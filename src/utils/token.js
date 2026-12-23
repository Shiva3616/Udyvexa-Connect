export function toBase64Url(input) {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(input) {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Generates an unsigned demo JWT (alg: "none", demo: true) strictly for the
 * local mock adapter. Real production tokens must always be signed server-side.
 */
export function createDemoJwt({ sub, email, name, role, expiresInMinutes = 30 }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const durationMinutes = Number(expiresInMinutes);
  const expSec =
    expiresInMinutes === null
      ? null
      : Number.isFinite(durationMinutes)
        ? nowSec + durationMinutes * 60
        : nowSec;

  const header = { alg: 'none', typ: 'JWT', demo: true };
  const payload = {
    sub,
    email,
    name,
    role,
    iat: nowSec,
    ...(expSec ? { exp: expSec } : {}),
    iss: 'udyvexa-mock-adapter',
  };

  return `${toBase64Url(JSON.stringify(header))}.${toBase64Url(JSON.stringify(payload))}.demo`;
}

export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const decoded = fromBase64Url(parts[1]);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export function getTokenExpiryMs(token) {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') return null;
  return payload.exp * 1000;
}

function isNonExpiringDemoToken(token) {
  if (!token || typeof token !== 'string') return false;
  const [encodedHeader] = token.split('.');
  const payload = decodeJwtPayload(token);
  if (!encodedHeader || !payload) return false;

  try {
    const header = JSON.parse(fromBase64Url(encodedHeader));
    return (
      header.demo === true &&
      payload.iss === 'udyvexa-mock-adapter' &&
      !Object.prototype.hasOwnProperty.call(payload, 'exp')
    );
  } catch {
    return false;
  }
}

export function isTokenExpired(token, bufferMs = 0) {
  const expiryMs = getTokenExpiryMs(token);
  if (!expiryMs) return !isNonExpiringDemoToken(token);
  return Date.now() + bufferMs >= expiryMs;
}

export function getRemainingTokenMs(token) {
  if (isNonExpiringDemoToken(token)) return Number.POSITIVE_INFINITY;
  const expiryMs = getTokenExpiryMs(token);
  if (!expiryMs) return 0;
  return Math.max(0, expiryMs - Date.now());
}
