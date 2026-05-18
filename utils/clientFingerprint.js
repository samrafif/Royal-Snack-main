const COOKIE_NAME = 'royal_client_id';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function readCookie(name) {
  return document.cookie
    .split('; ')
    .find(row => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

function writeCookie(name, value) {
  document.cookie = `${name}=${value}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

function createClientId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `client-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function getClientFingerprint() {
  const existing = readCookie(COOKIE_NAME);
  if (existing) return decodeURIComponent(existing);

  const next = createClientId();
  writeCookie(COOKIE_NAME, encodeURIComponent(next));
  return next;
}
