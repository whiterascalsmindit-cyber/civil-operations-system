/**
 * Indian Date Formatting Utilities
 * 
 * Rules:
 * - Display dates as DD/MM/YYYY (Indian standard), never YYYY-MM-DD.
 * - Internal storage remains ISO string (YYYY-MM-DD).
 * - Relative labels: "Today", "Yesterday", "Tomorrow".
 */

/**
 * Format ISO date string (YYYY-MM-DD) to Indian display format (DD/MM/YYYY)
 */
export function formatDateIN(isoDate: string | undefined | null): string {
  if (!isoDate) return '—';

  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;

  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

/**
 * Format ISO date string to relative label if applicable, else DD/MM/YYYY
 */
export function formatDateRelative(isoDate: string | undefined | null): string {
  if (!isoDate) return '—';

  const dateStr = isoDate.split('T')[0];
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  if (dateStr === todayStr) return 'Today';
  if (dateStr === yesterdayStr) return 'Yesterday';
  if (dateStr === tomorrowStr) return 'Tomorrow';

  return formatDateIN(isoDate);
}

/**
 * Format ISO timestamp to time string (HH:MM AM/PM)
 */
export function formatTimeIN(isoTimestamp: string | undefined | null): string {
  if (!isoTimestamp) return '—';

  try {
    const date = new Date(isoTimestamp);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
}

/**
 * Format ISO timestamp to "DD/MM/YYYY at HH:MM AM/PM"
 */
export function formatDateTimeIN(isoTimestamp: string | undefined | null): string {
  if (!isoTimestamp) return '—';

  const datePart = formatDateIN(isoTimestamp);
  const timePart = formatTimeIN(isoTimestamp);
  return `${datePart} at ${timePart}`;
}

/**
 * Get greeting based on time of day
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}
