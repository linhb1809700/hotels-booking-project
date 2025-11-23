/**
 * Format date to YYYY-MM-DD format
 */
export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Format date to readable string
 */
export const formatDateReadable = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Get date string for input field (YYYY-MM-DD)
 */
export const getDateInputValue = (date?: Date | string): string => {
  if (!date) return '';
  return formatDate(date);
};

/**
 * Get tomorrow's date as string
 */
export const getTomorrowDate = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDate(tomorrow);
};

/**
 * Get minimum date for check-in (today)
 */
export const getMinCheckInDate = (): string => {
  return formatDate(new Date());
};

