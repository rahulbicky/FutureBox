export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

export function getCountdownParts(targetIso: string, serverOffsetMs = 0): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  const nowMs = Date.now() + serverOffsetMs;
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));

  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  return { days, hours, minutes, seconds, totalSeconds: diffSec };
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatLocalDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatLocalDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name: string): string {
  const parts = (name || 'FB').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getLocalTimezoneLabel(): string {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  const offsetMin = -new Date().getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${tz} (UTC${sign}${hh}:${mm})`;
}

export interface Local12hParts {
  date: string;
  hour12: number;
  minute: number;
  ampm: 'AM' | 'PM';
}

export function dateTo12hParts(d: Date): Local12hParts {
  const yyyy = d.getFullYear();
  const mm = pad2(d.getMonth() + 1);
  const dd = pad2(d.getDate());
  const h24 = d.getHours();
  const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    date: `${yyyy}-${mm}-${dd}`,
    hour12,
    minute: d.getMinutes(),
    ampm,
  };
}

export function parts12hToDate(parts: Local12hParts): Date | null {
  if (!parts.date) return null;
  const [y, m, d] = parts.date.split('-').map(Number);
  if (!y || !m || !d) return null;
  let h24 = parts.hour12 % 12;
  if (parts.ampm === 'PM') h24 += 12;
  return new Date(y, m - 1, d, h24, parts.minute, 0, 0);
}
