// Same rules as backend services/authService.js, checked early for faster feedback.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  const value = email.trim();
  return value.length <= 254 && EMAIL.test(value) ? '' : 'Enter a valid email address.';
}

export function validateName(name) {
  const length = name.trim().length;
  return length >= 2 && length <= 100 ? '' : 'Name must be 2 to 100 characters.';
}

export function validatePassword(password) {
  if (password.length < 8 || !/\p{L}/u.test(password) || !/\d/.test(password)) {
    return 'Use at least 8 characters, with a letter and a number.';
  }
  return new TextEncoder().encode(password).length > 72 ? 'Password is too long (72 bytes at most).' : '';
}
