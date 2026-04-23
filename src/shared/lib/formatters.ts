import type {Language} from '@entities/user/types';

export function unmaskPhone(masked: string): string {
  return masked.replace(/\D/g, '');
}

export function isValidPhone(unmasked: string): boolean {
  return /^\d{11}$/.test(unmasked);
}

export function formatPhoneForDisplay(unmasked: string): string {
  if (unmasked.length !== 11) {
    return unmasked;
  }
  const d = unmasked;
  return `+${d[0]} (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9, 11)}`;
}

export function formatDateForDisplay(iso: string, lang: Language): string {
  if (!iso) {
    return '';
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return lang === 'ru' ? `${dd}.${mm}.${yyyy}` : `${yyyy}-${mm}-${dd}`;
}

export function calculateAge(iso: string, now: Date = new Date()): number {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return -1;
  }
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) {
    age--;
  }
  return age;
}
