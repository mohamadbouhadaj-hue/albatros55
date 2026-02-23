// ============================================================
// LOCAL STORAGE FALLBACK
// ============================================================
// When Firebase is not configured, the app uses localStorage
// with simulated user accounts for demonstration.
// Each "user" gets a separate namespace in localStorage.
// ============================================================

export interface LocalUser {
  uid: string;
  email: string;
}

interface UserRecord {
  email: string;
  password: string;
  uid: string;
}

const USERS_KEY = 'ft_users';
const SESSION_KEY = 'ft_session';

function getUsers(): UserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: UserRecord[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateUID(): string {
  return 'local_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

export function localSignUp(email: string, password: string): LocalUser {
  const users = getUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  const uid = generateUID();
  users.push({ email, password, uid });
  saveUsers(users);
  const user = { uid, email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function localLogin(email: string, password: string): LocalUser {
  const users = getUsers();
  const found = users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!found) {
    throw new Error('Invalid email or password.');
  }
  const user = { uid: found.uid, email: found.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function localLogout() {
  localStorage.removeItem(SESSION_KEY);
}

export function getLocalSession(): LocalUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Per-user data storage
function userDataKey(uid: string): string {
  return `ft_data_${uid}`;
}

export interface DailyEntryLocal {
  id: string;
  date: string;
  newCustomers: number;
  revenue: number;
  returningCustomers: number;
  repeatRevenue: number;
  adsCost: number;
}

export function loadLocalEntries(uid: string): DailyEntryLocal[] {
  try {
    const raw = localStorage.getItem(userDataKey(uid));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalEntries(uid: string, entries: DailyEntryLocal[]) {
  localStorage.setItem(userDataKey(uid), JSON.stringify(entries));
}

export function clearLocalEntries(uid: string) {
  localStorage.removeItem(userDataKey(uid));
}
