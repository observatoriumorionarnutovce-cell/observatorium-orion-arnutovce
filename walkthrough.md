# Security Summary

**Reviewed Files**: 22  
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Browser Script & Frame Protections | `server.ts` | 18 | The server set basic hardening headers but lacked an explicit Content Security Policy (`Content-Security-Policy`) and `Cross-Origin-Opener-Policy` header, and did not configure `trust proxy`. | Medium | Fixed | Added a scoped `Content-Security-Policy` (`object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action`), `Cross-Origin-Opener-Policy: same-origin`, and `app.set('trust proxy', 1)` so rate limiting and HTTPS detection work accurately behind reverse proxies. |
| Cross-Origin Mutation Guard | `src/server/apiRouter.ts` | 92 | Cookie-based admin mutations validated `Origin`, but did not fall back to validating `Referer` when `Origin` was omitted on certain cross-site submissions. | Medium | Fixed | Extended `isOriginAllowedForCookieMutation` to validate the `Referer` origin against `ALLOWED_ORIGINS` whenever `Origin` is absent, rejecting untrusted or malformed referers with `403`. |
| Unbounded In-Memory Rate & Auth Maps | `src/server/apiRouter.ts` | 37 | Rate-limit buckets, login lockout records, and active session maps could grow without an upper bound under sustained request floods. | Medium | Fixed | Added `MAX_SECURITY_MAP_ENTRIES = 5000` with `pruneExpiredBucketEntries()` and `pruneAuthMaps()` to evict expired or oldest entries before inserting new keys. |
| Form Automated Bot Submissions | `src/utils/emailForms.ts` | 48 | Contact/reservation and newsletter email submissions lacked a honeypot trap field, allowing simple automated bots to post directly. | Low | Fixed | Added hidden offscreen honeypot fields (`website_url` / `home-newsletter-honeypot`) and checked `isHoneypotTriggered` inside `submitFormEmail` to discard bot submissions silently without forwarding to external email handlers. |
| Incomplete Local Data Erasure | `src/pages/ProfilePage.tsx` | 123 | Clearing user data called raw `localStorage.clear()`, bypassing the consent state flag and leaving storage/session remnants inconsistent with privacy controls. | Low | Fixed | Switched `handleConfirmClearData` to `declineCookiesAndStorage()`, wiping all `orion_*` keys from `localStorage`, `sessionStorage`, and cookies and enforcing a strict zero-storage mode until explicit re-consent. |
| Storage Guard Override on Necessary Mode | `src/utils/storageGuard.ts` | 40 | Selecting essential-only cookies or reloading could leave optional storage unguarded or lose the user's explicit essential-only choice. | Low | Fixed | Preserved `orion_cookie_consent_v1 === 'necessary'` while blocking writes to optional keys when optional storage is not consented, preventing persistent re-prompting without tracking or writing non-essential browser data. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Server Proxy | `src/server/apiRouter.ts` | `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_ACCESS_KEY` are read solely from server `process.env` and never bundled into client code. |
| Admin Authentication & Brute-Force Lockout | `src/server/apiRouter.ts` | Admin keys are compared with constant-time SHA-256 `crypto.timingSafeEqual`, limited to 5 attempts before a 15-minute lockout, and backed by `HttpOnly` session tokens with 30-minute sliding expiration. |
| Privacy-Safe Audit Logging | `src/server/apiRouter.ts` | Security events sanitize embedded IPv4 addresses and hash client IPs with a server-side salt (`crypto.createHash('sha256')`) before storing in memory or Supabase. |
| Request Rate Limiting | `src/server/apiRouter.ts` | AI chat, research, draft, and image endpoints enforce IP-based throttling (`checkRateLimit`, 30 requests/minute) using proxy-aware `req.ip`. |
| HTML & Email Input Escaping | `src/utils/emailForms.ts` | Form inputs are trimmed, sanitized, and checked against a client honeypot before serialization; React bindings render user input as text rather than unescaped HTML. |
| Dependency Security | `package.json` | Audited locked packages with `bun audit` after all edits (`0` vulnerabilities reported across 273 packages). |

---

## PoC Verification

### Unbounded Security Map Growth Under Repeated Requests

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unbounded In-Memory Rate Limit & Auth Maps |
| Impact | Medium |
| Affected File | `src/server/apiRouter.ts:37` |
| Test Scenario | Burst of 5,001 distinct client IP requests to `POST /api/orion-ai/stream` or `POST /api/admin/login` |

#### How It Was Fixed
Introduced `MAX_SECURITY_MAP_ENTRIES = 5000` with `pruneExpiredBucketEntries(now)` and `pruneAuthMaps(now)` invoked right before inserting new entries into `RATE_BUCKET`, `activeAdminSessions`, or `loginAttempts`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | A new client IP reaches `POST /api/orion-ai/stream` (`src/server/apiRouter.ts:315`) or `POST /api/admin/login` (`src/server/apiRouter.ts:644`) | Enters `checkRateLimit(clientIp)` or `pruneAuthMaps(now)` |
| 2 | `checkRateLimit` (`src/server/apiRouter.ts:55`) sees a new entry and invokes `pruneExpiredBucketEntries(now)` (`src/server/apiRouter.ts:39`); similarly `pruneAuthMaps(now)` runs at `src/server/apiRouter.ts:533` | Expired entries are removed first; if still at or above `5000`, the oldest entry is evicted |
| 3 | The new entry is inserted into the bounded map (`src/server/apiRouter.ts:56`) | **Handled Safely** — map size stays capped at 5,000 entries |

#### Conclusion
**Fix Verified** - Neither rate-limit tracking nor failed-login tracking can grow memory without bound across distinct client IPs.

---

### Cookie-Authenticated Admin Action Without `Origin` Header

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing `Referer` Fallback on Cookie-Based State Changes |
| Impact | Medium |
| Affected File | `src/server/apiRouter.ts:92` |
| Test Scenario | `POST /api/admin/change-key` sent with a valid `orion_admin_token` cookie, empty `Origin` header, and `Referer: https://evil.example/attack.html` |

#### How It Was Fixed
Updated `isOriginAllowedForCookieMutation(req)` to extract `new URL(referer).origin` when `req.headers.origin` is absent and compare it strictly against `allowed` origins, returning `false` on mismatch or parse failure.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/admin/change-key` enters `verifyAdminAuthMiddleware` (`src/server/apiRouter.ts:613`) | `extractTokenFromRequest` returns `viaCookie: true` (`src/server/apiRouter.ts:608`) |
| 2 | Middleware checks `!isOriginAllowedForCookieMutation(req)` (`src/server/apiRouter.ts:626`), which evaluates `req.headers.referer` (`src/server/apiRouter.ts:107-115`) because `Origin` is missing | `new URL('https://evil.example/attack.html').origin` is not in `allowed`, returning `false` |
| 3 | Middleware executes lines `628-629` | **Handled Safely** — HTTP `403` CSRF rejection is returned before any key change runs |

#### Conclusion
**Fix Verified** - Cross-site cookie-authenticated requests bearing an untrusted `Referer` are blocked even when `Origin` is omitted.
