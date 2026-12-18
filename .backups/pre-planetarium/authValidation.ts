import { UserProfile } from '../types/academy';

export interface RegistrationValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateRegistrationInput(data: {
  email: string;
  password?: string;
  confirmPassword?: string;
  username: string;
  termsAccepted: boolean;
}): RegistrationValidationResult {
  const errors: Record<string, string> = {};

  const emailTrimmed = data.email.trim();
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailTrimmed || !emailRegex.test(emailTrimmed)) {
    errors.email = 'Zadajte platnú e-mailovú adresu v správnom formáte.';
  }

  const usernameTrimmed = data.username.trim();
  const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
  if (!usernameTrimmed || !usernameRegex.test(usernameTrimmed)) {
    errors.username = 'Používateľské meno musí mať 3 až 30 znakov (písmená, čísla, podčiarkovník).';
  }

  if (data.password !== undefined) {
    if (data.password.length < 8) {
      errors.password = 'Heslo musí mať minimálne 8 znakov.';
    } else if (!/[A-Za-z]/.test(data.password) || !/[0-9]/.test(data.password)) {
      errors.password = 'Heslo musí obsahovať aspoň jedno písmeno a jednu číslicu.';
    }

    if (data.confirmPassword !== undefined && data.password !== data.confirmPassword) {
      errors.confirmPassword = 'Heslá sa nezhodujú. Skontrolujte zadané heslá.';
    }
  }

  if (!data.termsAccepted) {
    errors.terms = 'Pre registráciu je povinný súhlas so spracovaním údajov a pravidlami.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function canViewProfile(
  profile: Pick<UserProfile, 'username' | 'isPublic'>,
  currentUser: Pick<UserProfile, 'username'> | null
): boolean {
  if (profile.isPublic) return true;
  if (!currentUser) return false;
  return currentUser.username.toLowerCase() === profile.username.toLowerCase();
}

export function canEditProfile(
  profile: Pick<UserProfile, 'username'>,
  currentUser: Pick<UserProfile, 'username'> | null
): boolean {
  if (!currentUser) return false;
  return currentUser.username.toLowerCase() === profile.username.toLowerCase();
}

export function filterPublicProfiles<T extends Pick<UserProfile, 'isPublic'>>(profiles: T[]): T[] {
  return profiles.filter((p) => p.isPublic !== false);
}

export function calculateQuizScore(
  answers: Record<number, number>,
  correctIndices: number[]
): { scorePct: number; correctCount: number; totalCount: number; passed: boolean } {
  const totalCount = correctIndices.length;
  if (totalCount === 0) {
    return { scorePct: 100, correctCount: 0, totalCount: 0, passed: true };
  }

  let correctCount = 0;
  correctIndices.forEach((correctIdx, qIdx) => {
    if (answers[qIdx] === correctIdx) {
      correctCount++;
    }
  });

  const scorePct = Math.round((correctCount / totalCount) * 100);
  return {
    scorePct,
    correctCount,
    totalCount,
    passed: scorePct >= 70,
  };
}
