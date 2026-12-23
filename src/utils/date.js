export const CALENDAR_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const CALENDAR_MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const CALENDAR_YEARS = [2025, 2026, 2027];

export function formatIsoDate(isoString) {
  if (!isoString) return 'Not set';
  const parts = String(isoString).split('-');
  if (parts.length !== 3) return isoString;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = String(Number(parts[2])).padStart(2, '0');
  if (!year || monthIdx < 0 || monthIdx > 11) return isoString;
  return `${day} ${CALENDAR_MONTH_SHORT[monthIdx]} ${year}`;
}

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
