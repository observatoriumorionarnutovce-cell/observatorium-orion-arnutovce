import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  validateRegistrationInput,
  canViewProfile,
  canEditProfile,
  filterPublicProfiles,
} from './authValidation';
import { parseAppLocation } from './appRouting';
import { evaluateSupabaseConfig, DEFAULT_ORION_SUPABASE_URL } from './supabaseClient';
import { dbProfileToUserProfile, isRealSupabaseUserId, localizeAuthErrorSk } from './supabaseAuthService';
import { buildSafeAvatarObjectPath, extractProfileAvatarPath } from './supabaseStorageService';

test('Orion ID: validates registration form strictly and returns localized errors', () => {
  const validResult = validateRegistrationInput({
    email: 'pozorovatel@observatorium.sk',
    password: 'SuperSecret123',
    confirmPassword: 'SuperSecret123',
    username: 'arnutovce_astro',
    termsAccepted: true,
  });
  assert.equal(validResult.valid, true);
  assert.equal(Object.keys(validResult.errors).length, 0);

  const badEmail = validateRegistrationInput({
    email: 'neplatny-email',
    password: 'SuperSecret123',
    confirmPassword: 'SuperSecret123',
    username: 'astro_test',
    termsAccepted: true,
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);

  const shortPass = validateRegistrationInput({
    email: 'test@orion.sk',
    password: 'short',
    confirmPassword: 'short',
    username: 'astro_test',
    termsAccepted: true,
  });
  assert.equal(shortPass.valid, false);
  assert.ok(shortPass.errors.password);

  const noNumPass = validateRegistrationInput({
    email: 'test@orion.sk',
    password: 'OnlyLettersPassword',
    confirmPassword: 'OnlyLettersPassword',
    username: 'astro_test',
    termsAccepted: true,
  });
  assert.equal(noNumPass.valid, false);
  assert.ok(noNumPass.errors.password);

  const mismatchPass = validateRegistrationInput({
    email: 'test@orion.sk',
    password: 'Password123',
    confirmPassword: 'Password456',
    username: 'astro_test',
    termsAccepted: true,
  });
  assert.equal(mismatchPass.valid, false);
  assert.ok(mismatchPass.errors.confirmPassword);

  const noTerms = validateRegistrationInput({
    email: 'test@orion.sk',
    password: 'Password123',
    confirmPassword: 'Password123',
    username: 'astro_test',
    termsAccepted: false,
  });
  assert.equal(noTerms.valid, false);
  assert.ok(noTerms.errors.terms);

  const badUsername = validateRegistrationInput({
    email: 'test@orion.sk',
    password: 'Password123',
    confirmPassword: 'Password123',
    username: 'ab',
    termsAccepted: true,
  });
  assert.equal(badUsername.valid, false);
  assert.ok(badUsername.errors.username);
});

test('Orion ID & Profiles: enforces profile visibility and editing authorization', () => {
  const publicUser = { id: 'u-1', username: 'starlight', isPublic: true };
  const privateUser = { id: 'u-2', username: 'shadow_sky', isPublic: false };
  const currentUserA = { id: 'u-1', username: 'starlight' };
  const currentUserB = { id: 'u-3', username: 'meteor_man' };

  assert.equal(canViewProfile(publicUser, null), true, 'Guest can view public profile');
  assert.equal(canViewProfile(publicUser, currentUserB), true, 'User B can view public profile');

  assert.equal(canViewProfile(privateUser, null), false, 'Guest cannot view private profile');
  assert.equal(canViewProfile(privateUser, currentUserB), false, 'User B cannot view private profile of User A');
  assert.equal(canViewProfile(privateUser, { username: 'shadow_sky' }), true, 'Owner can view own private profile');

  assert.equal(canEditProfile(publicUser, currentUserA), true, 'Owner can edit profile');
  assert.equal(canEditProfile(publicUser, currentUserB), false, 'Other user cannot edit profile');
  assert.equal(canEditProfile(publicUser, null), false, 'Guest cannot edit profile');

  const directory = [
    { username: 'user1', isPublic: true },
    { username: 'user2', isPublic: false },
    { username: 'user3', isPublic: true },
  ];
  const publicOnly = filterPublicProfiles(directory);
  assert.equal(publicOnly.length, 2);
  assert.deepEqual(publicOnly.map((u) => u.username), ['user1', 'user3']);
});

test('App Routing: parses hash routes, subpaths, password recovery, and GitHub Pages 404 redirects', () => {
  assert.deepEqual(parseAppLocation('#domov'), { page: 'domov' });

  assert.deepEqual(parseAppLocation('#profil/starlight_zk'), { page: 'profil', username: 'starlight_zk' });

  assert.deepEqual(parseAppLocation('#orion-id'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#/orion-id?mode=forgot'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#/orion-id/recovery'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#access_token=abc123&type=recovery'), { page: 'profil' });
  assert.deepEqual(parseAppLocation('#access_token=abc123&type=signup'), { page: 'profil' });
  assert.deepEqual(parseAppLocation('#register'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#rezervacie'), { page: 'kontakt' });

  assert.deepEqual(parseAppLocation('', '', '?p=/profil/novak'), { page: 'profil', username: 'novak' });

  assert.deepEqual(parseAppLocation('#neznama-cesta-404'), { page: 'domov' });

  const expiredRecovery = parseAppLocation('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
  assert.equal(expiredRecovery.page, 'profil');
});

test('Stage 3 Supabase Config: accepts sb_publishable_ key, blocks sb_secret_ key, and validates Orion project', () => {
  const pubOk = evaluateSupabaseConfig(DEFAULT_ORION_SUPABASE_URL, 'sb_publishable_example_public_key_123');
  assert.equal(pubOk.configured, true);
  assert.equal(pubOk.keyType, 'publishable');
  assert.equal(pubOk.projectRef, 'yfekbzitudruubcgeaiw');
  assert.equal(pubOk.isBlockedSecret, false);

  const secretBlocked = evaluateSupabaseConfig(DEFAULT_ORION_SUPABASE_URL, 'sb_secret_dangerous_key_999');
  assert.equal(secretBlocked.configured, false);
  assert.equal(secretBlocked.isBlockedSecret, true);

  const missingKey = evaluateSupabaseConfig(DEFAULT_ORION_SUPABASE_URL, '');
  assert.equal(missingKey.configured, false);
});

test('Stage 3 Profile Mapping, Localized Errors & Sandbox Isolation: fail-closed privacy and UUID guard', () => {
  const mapped = dbProfileToUserProfile({
    id: '550e8400-e29b-41d4-a716-446655440000',
    handle: 'spis_astronom',
    display_name: 'Ján Kováč',
    bio: 'Pozorovateľ zo Spiša',
    equipment: 'Bresser Spica 130/650',
    preferred_units: 'imperial',
    is_public: true,
    created_at: '2026-12-05T10:00:00Z',
  });
  assert.equal(mapped.username, 'spis_astronom');
  assert.equal(mapped.displayName, 'Ján Kováč');
  assert.equal(mapped.equipment, 'Bresser Spica 130/650');
  assert.equal(mapped.preferredUnits, 'imperial');
  assert.equal(mapped.isPublic, true);

  const defaultPrivate = dbProfileToUserProfile({
    id: '550e8400-e29b-41d4-a716-446655440001',
    handle: 'tajny',
  });
  assert.equal(defaultPrivate.isPublic, false, 'Omitted is_public must fail closed to false');
  assert.equal(defaultPrivate.preferredUnits, 'metric');

  const adminMapped = dbProfileToUserProfile({
    id: '550e8400-e29b-41d4-a716-446655440002',
    handle: 'orion_arnutovce',
    display_name: 'Observatórium Orion Arnutovce',
    role: 'admin',
    is_public: true,
  });
  assert.equal(adminMapped.role, 'admin');
  assert.equal(defaultPrivate.role, 'member', 'Omitted role must fail closed to member');

  const adminSql = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/migrations/008_admin_observatorium_orion_arnutovce.sql'),
    'utf8'
  );
  assert.ok(adminSql.includes("email_confirmed_at IS NOT NULL"), 'Admin migration must require confirmed email');
  assert.ok(adminSql.includes("'Observatórium Orion Arnutovce'"));
  assert.equal(/password|encrypted_password/i.test(adminSql), false, 'Migration 008 must never hardcode passwords');

  assert.equal(isRealSupabaseUserId('550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isRealSupabaseUserId('sandbox-1733400000'), false);
  assert.equal(isRealSupabaseUserId('guest'), false);

  assert.match(localizeAuthErrorSk('Invalid login credentials'), /Nesprávna e-mailová adresa/);
  assert.match(localizeAuthErrorSk('Email not confirmed'), /nebola potvrdená/);
  assert.match(localizeAuthErrorSk('otp_expired'), /vypršala/);
  assert.match(localizeAuthErrorSk('duplicate key value violates unique constraint "profiles_handle_key"'), /prezývka/);
});

test('Storage Paths: generates safe avatar paths and blocks directory traversal', () => {
  const uid = '550e8400-e29b-41d4-a716-446655440000';
  const objPath = buildSafeAvatarObjectPath(uid, 'image/webp');
  assert.ok(objPath.startsWith(`${uid}/avatar-`));
  assert.ok(objPath.endsWith('.webp'));
  assert.equal(
    extractProfileAvatarPath(`https://yfekbzitudruubcgeaiw.supabase.co/storage/v1/object/authenticated/profile-avatars/${objPath}`),
    objPath
  );
  assert.equal(
    extractProfileAvatarPath('https://yfekbzitudruubcgeaiw.supabase.co/storage/v1/object/authenticated/profile-avatars/../../etc/passwd'),
    null
  );
  assert.equal(extractProfileAvatarPath('../secret.png'), null);
  assert.equal(extractProfileAvatarPath('..%2F..%2Fsecret.png'), null);
  assert.equal(extractProfileAvatarPath('uid\\..\\secret.png'), null);
});

test('Auth Error Localization & Expired Session Security: Slovak user-friendly messages without internal leaks', () => {
  assert.match(localizeAuthErrorSk('Invalid login credentials'), /Nesprávna e-mailová adresa alebo heslo/);
  assert.match(localizeAuthErrorSk('otp_expired'), /vypršala/);
  assert.match(localizeAuthErrorSk('duplicate key value violates unique constraint profiles_handle_key'), /prezývka/);
  assert.match(localizeAuthErrorSk('Auth session missing!'), /vypršala/);
  assert.match(localizeAuthErrorSk('PGRST116 0 rows'), /nenašiel/);
  assert.match(localizeAuthErrorSk('Failed to fetch'), /internetové pripojenie/);
});

test('GitHub Actions deploy.yml Audit: enforces audit, tests, fail-fast Supabase key check, and zero secrets in dist', () => {
  const workflow = fs.readFileSync(
    path.resolve(process.cwd(), '.github/workflows/deploy.yml'),
    'utf8'
  );
  assert.ok(workflow.includes('bun audit'));
  assert.ok(workflow.includes('npx tsc --noEmit'));
  assert.ok(workflow.includes('npm test'));
  assert.ok(workflow.includes('npm run build'));
  assert.ok(workflow.includes('if [ -z "$VITE_SUPABASE_PUBLISHABLE_KEY" ]; then'));
  assert.ok(workflow.includes('exit 1'));
  assert.ok(workflow.includes('sb_secret_'));
  assert.ok(workflow.includes('service_role'));
  assert.ok(workflow.includes('yfekbzitudruubcgeaiw.supabase.co'));
});
