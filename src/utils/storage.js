export const STORAGE_KEYS = {
  THEME: 'udyvexaTheme',
  PROFILE_IMAGE: 'udyvexaProfileImage',
  PASSWORD_HASH: 'udyvexaPasswordHash',
  PASSWORD_UPDATED_AT: 'udyvexaPasswordUpdatedAt',
  REGISTERED_USERS: 'udyvexaRegisteredUsers',
  AUTH_SESSION: 'udyvexaAuthSession',
  MOCK_DB: 'udyvexaMockDbV1',
  LEGACY_LOGGED_IN: 'udyvexaLoggedIn',
  LEGACY_EMAIL: 'udyvexaUserEmail',
};

export function readStorage(key, fallback = null, area = 'local') {
  try {
    const store = area === 'session' ? window.sessionStorage : window.localStorage;
    const raw = store.getItem(key);
    if (raw === null) return fallback;
    return raw;
  } catch {
    return fallback;
  }
}

export function readJsonStorage(key, fallback = null, area = 'local') {
  const raw = readStorage(key, null, area);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value, area = 'local') {
  try {
    const store = area === 'session' ? window.sessionStorage : window.localStorage;
    store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function writeJsonStorage(key, value, area = 'local') {
  try {
    return writeStorage(key, JSON.stringify(value), area);
  } catch {
    return false;
  }
}

export function removeStorage(key, area = 'local') {
  try {
    const store = area === 'session' ? window.sessionStorage : window.localStorage;
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function clearLegacyAuthFlags() {
  removeStorage(STORAGE_KEYS.LEGACY_LOGGED_IN, 'session');
  removeStorage(STORAGE_KEYS.LEGACY_EMAIL, 'session');
  removeStorage(STORAGE_KEYS.LEGACY_LOGGED_IN, 'local');
  removeStorage(STORAGE_KEYS.LEGACY_EMAIL, 'local');
}
