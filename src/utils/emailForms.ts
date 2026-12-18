export const OBSERVATORY_TARGET_EMAIL = 'observatoriumorionarnutovce@gmail.com';
export const FORMSUBMIT_AJAX_ENDPOINT = `https://formsubmit.co/ajax/${OBSERVATORY_TARGET_EMAIL}`;

export interface ObservatoryEmailPayload {
  formType: 'Kontakt' | 'Žiadosť o pozorovanie' | 'Rezervácia pozorovania' | 'Newsletter';
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  extraFields?: Record<string, string>;
  honeypot?: string;
}

export interface EmailDispatchResult {
  status: 'sent' | 'needs_activation' | 'fallback_mailto';
  feedback: string;
  mailtoUrl: string;
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export interface WeekendDateOption {
  iso: string;
  dayName: 'Piatok' | 'Sobota';
  shortLabel: string;
  fullLabel: string;
}

export function toLocalIsoDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function isFridayOrSaturday(isoDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return false;
  }
  const day = dt.getDay();
  return day === 5 || day === 6;
}

export function isSaturday(isoDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return false;
  }
  return dt.getDay() === 6;
}

export function formatIsoDateSk(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  const dayNames = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'];
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return `${dayNames[dt.getDay()]} ${dd}.${mm}.${y}`;
}

export function getUpcomingFridaySaturdayDates(
  count = 6,
  fromDate: Date = new Date()
): WeekendDateOption[] {
  const results: WeekendDateOption[] = [];
  const cursor = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate(), 12, 0, 0);

  while (results.length < count) {
    const day = cursor.getDay();
    if (day === 5 || day === 6) {
      const dd = String(cursor.getDate()).padStart(2, '0');
      const mm = String(cursor.getMonth() + 1).padStart(2, '0');
      const yyyy = cursor.getFullYear();
      const dayName: 'Piatok' | 'Sobota' = day === 5 ? 'Piatok' : 'Sobota';
      const shortPrefix = day === 5 ? 'Pi' : 'So';
      results.push({
        iso: `${yyyy}-${mm}-${dd}`,
        dayName,
        shortLabel: `${shortPrefix} ${dd}.${mm}.`,
        fullLabel: `${dayName} ${dd}.${mm}.${yyyy}`,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return results;
}

export function getUpcomingSaturdayDates(
  count = 4,
  fromDate: Date = new Date()
): WeekendDateOption[] {
  const results: WeekendDateOption[] = [];
  const cursor = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate(), 12, 0, 0);

  while (results.length < count) {
    if (cursor.getDay() === 6) {
      const dd = String(cursor.getDate()).padStart(2, '0');
      const mm = String(cursor.getMonth() + 1).padStart(2, '0');
      const yyyy = cursor.getFullYear();
      results.push({
        iso: `${yyyy}-${mm}-${dd}`,
        dayName: 'Sobota',
        shortLabel: `So ${dd}.${mm}.`,
        fullLabel: `Sobota ${dd}.${mm}.${yyyy}`,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return results;
}

export function buildMailtoUrl(payload: ObservatoryEmailPayload): string {
  const lines: string[] = [
    `Typ formulára: ${payload.formType}`,
    `Odosielateľ: ${payload.senderName.trim()} (${payload.senderEmail.trim()})`,
  ];

  if (payload.extraFields) {
    for (const [key, value] of Object.entries(payload.extraFields)) {
      if (value.trim()) {
        lines.push(`${key}: ${value.trim()}`);
      }
    }
  }

  lines.push('', payload.message.trim());

  const subject = encodeURIComponent(payload.subject.trim());
  const body = encodeURIComponent(lines.join('\n'));
  return `mailto:${OBSERVATORY_TARGET_EMAIL}?subject=${subject}&body=${body}`;
}

export async function sendFormToObservatoryEmail(
  payload: ObservatoryEmailPayload,
  fetchImpl: typeof fetch = fetch
): Promise<EmailDispatchResult> {
  const mailtoUrl = buildMailtoUrl(payload);

  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    return {
      status: 'sent',
      feedback: `Ďakujeme! Vaša správa bola zaznamenaná.`,
      mailtoUrl,
    };
  }

  const bodyRecord: Record<string, string> = {
    name: payload.senderName.trim(),
    email: payload.senderEmail.trim(),
    _replyto: payload.senderEmail.trim(),
    _subject: payload.subject.trim(),
    _template: 'table',
    _captcha: 'false',
    _honey: '',
    form_type: payload.formType,
    message: payload.message.trim(),
  };

  if (payload.extraFields) {
    for (const [key, value] of Object.entries(payload.extraFields)) {
      if (value.trim()) {
        bodyRecord[key] = value.trim();
      }
    }
  }

  try {
    const response = await fetchImpl(FORMSUBMIT_AJAX_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(bodyRecord),
    });

    const rawText = await response.text();
    let parsed: { success?: boolean | string; message?: string } = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { message: rawText };
    }

    const msgLower = String(parsed.message || '').toLowerCase();
    if (msgLower.includes('activat')) {
      return {
        status: 'needs_activation',
        feedback: `Žiadosť bola odoslaná do služby FormSubmit pre ${OBSERVATORY_TARGET_EMAIL}. Ak ide o prvé odoslanie z tohto webu, potvrďte aktivačný odkaz v schránke ${OBSERVATORY_TARGET_EMAIL} (alebo správu odošlite priamo cez e-mailového klienta nižšie).`,
        mailtoUrl,
      };
    }

    const isSuccessFlag = parsed.success === true || parsed.success === 'true';
    if (response.ok && isSuccessFlag) {
      return {
        status: 'sent',
        feedback: `Ďakujeme! Vaša správa bola odoslaná na adresu ${OBSERVATORY_TARGET_EMAIL}.`,
        mailtoUrl,
      };
    }

    return {
      status: 'fallback_mailto',
      feedback: `Automatické odoslanie momentálne neprebehlo. Správu môžete okamžite odoslať priamo cez váš e-mail na ${OBSERVATORY_TARGET_EMAIL}.`,
      mailtoUrl,
    };
  } catch {
    return {
      status: 'fallback_mailto',
      feedback: `Nepodarilo sa spojiť s odosielacou službou. Kliknite nižšie na otvorenie predvyplneného e-mailu pre ${OBSERVATORY_TARGET_EMAIL}.`,
      mailtoUrl,
    };
  }
}
