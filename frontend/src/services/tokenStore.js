// Only the JWT is persisted. Passwords and profile data are never stored.
export const TOKEN_KEY = 'techpulse.token';
let memory = null; // used when storage is blocked (some private modes)

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return memory;
  }
};

export const setToken = (token) => {
  memory = token;
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch { /* memory only */ }
};

export const clearToken = () => {
  memory = null;
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch { /* memory only */ }
};
