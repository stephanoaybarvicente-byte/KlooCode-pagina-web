// Manejo de almacenamiento local (LocalStorage) para usuarios y sesión.
// Las claves incluyen soporte de migración desde claves legacy.
const USERS_KEY = 'kloocode-users';
const CURRENT_USER_KEY = 'kloocode-current-user';
// Legacy keys (used before rebranding) — keep for migration/backwards compatibility
const LEGACY_USERS_KEY = 'edulab-users';
const LEGACY_CURRENT_USER_KEY = 'edulab-current-user';

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function ensureUserShape(user) {
  if (!user) return null;
  const baseProgress = {
    courses: {
      java: { started: false, completedTopics: [], videosSeen: [], quizzesCompleted: [], exercisesCompleted: [], scores: [] },
      javascript: { started: false, completedTopics: [], videosSeen: [], quizzesCompleted: [], exercisesCompleted: [], scores: [] },
      python: { started: false, completedTopics: [], videosSeen: [], quizzesCompleted: [], exercisesCompleted: [], scores: [] }
    }
  };

  return {
    id: user.id || crypto.randomUUID(),
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    visibleName: user.visibleName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Usuario',
    password: user.password,
    profilePhoto: user.profilePhoto || 'assets/images/default-avatar.svg',
    theme: user.theme || 'light',
    progress: { ...baseProgress, ...user.progress, courses: { ...baseProgress.courses, ...(user.progress?.courses || {}) } },
    createdAt: user.createdAt || new Date().toISOString()
  };
}

// Asegura que el objeto usuario tenga la forma mínima esperada por la app.

export function loadUsers() {
  // Try current key first, then legacy key and migrate if needed
  let raw = localStorage.getItem(USERS_KEY);
  if (!raw) {
    const legacy = localStorage.getItem(LEGACY_USERS_KEY);
    if (legacy) {
      // migrate legacy users to new key
      localStorage.setItem(USERS_KEY, legacy);
      localStorage.removeItem(LEGACY_USERS_KEY);
      raw = legacy;
      try { console.info('Migrated users from legacy LocalStorage key.'); } catch {}
    }
  }
  const parsed = safeParse(raw) || [];
  return parsed.map(ensureUserShape).filter(Boolean);
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function saveCurrentUser(user) {
  const normalized = ensureUserShape(user);
  if (!normalized) return null;
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(normalized));
  return normalized;
}

export function getCurrentUser() {
  let raw = localStorage.getItem(CURRENT_USER_KEY);
  if (!raw) {
    const legacy = localStorage.getItem(LEGACY_CURRENT_USER_KEY);
    if (legacy) {
      // migrate legacy current user
      localStorage.setItem(CURRENT_USER_KEY, legacy);
      localStorage.removeItem(LEGACY_CURRENT_USER_KEY);
      raw = legacy;
      try { console.info('Migrated current user from legacy LocalStorage key.'); } catch {}
    }
  }
  const parsed = safeParse(raw);
  return ensureUserShape(parsed);
}

export function clearCurrentUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function registerUser(payload) {
  const users = loadUsers();
  const exists = users.some((user) => user.email === payload.email);
  if (exists) return { ok: false, message: 'Este correo ya está registrado.' };

  const user = ensureUserShape({
    id: crypto.randomUUID(),
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    visibleName: `${payload.firstName} ${payload.lastName}`,
    password: payload.password,
    profilePhoto: 'assets/images/default-avatar.svg',
    theme: 'light',
    progress: {
      courses: {
        java: { started: false, completedTopics: [], videosSeen: [], quizzesCompleted: [], exercisesCompleted: [], scores: [] },
        javascript: { started: false, completedTopics: [], videosSeen: [], quizzesCompleted: [], exercisesCompleted: [], scores: [] },
        python: { started: false, completedTopics: [], videosSeen: [], quizzesCompleted: [], exercisesCompleted: [], scores: [] }
      }
    },
    createdAt: new Date().toISOString()
  });

  users.push(user);
  saveUsers(users);
  saveCurrentUser(user);
  return { ok: true, user };
}

export function authenticateUser(email, password) {
  const users = loadUsers();
  const user = users.find((entry) => entry.email === email && entry.password === password);
  if (!user) return { ok: false, message: 'Credenciales inválidas.' };
  saveCurrentUser(user);
  return { ok: true, user };
}

export function updateStoredUser(updatedUser) {
  const users = loadUsers();
  const index = users.findIndex((user) => user.id === updatedUser.id);
  if (index >= 0) {
    users[index] = ensureUserShape(updatedUser);
    saveUsers(users);
    saveCurrentUser(users[index]);
    return users[index];
  }
  return null;
}
