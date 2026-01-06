export const formatTimestamp = (): string =>
  new Date().toLocaleString('de-DE', { hour12: false });

export const log = (message: string): void => {
  console.log(`[${formatTimestamp()}] ${message}`);
};

export const warn = (message: string, err?: unknown): void => {
  console.warn(`[${formatTimestamp()}] WARNING: ${message}`, err || '');
};

export const error = (message: string, err?: unknown): void => {
  console.error(`[${formatTimestamp()}] ERROR: ${message}`, err || '');
};
