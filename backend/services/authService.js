import bcrypt from 'bcrypt';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

const SALT_ROUNDS = 12;
const MAX_PASSWORD_BYTES = 72; // bcrypt silently ignores anything beyond this
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Compared against when no user exists, so response time does not reveal registered emails.
let dummyHash;
const getDummyHash = () => (dummyHash ??= bcrypt.hash('no-such-user', SALT_ROUNDS));

// Type checks also block query-operator input such as { "$ne": null }.
function requireStrings(fields) {
  for (const [name, value] of Object.entries(fields)) {
    if (typeof value !== 'string') throw ApiError.badRequest(`${name} must be a string`);
  }
}

function normalizeEmail(email) {
  const value = email.trim().toLowerCase();
  if (value.length > 254 || !EMAIL_REGEX.test(value)) {
    throw ApiError.badRequest('Please provide a valid email address');
  }
  return value;
}

const tooLong = (password) => Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES;

function checkPasswordStrength(password) {
  if (password.length < 8 || !/\p{L}/u.test(password) || !/\d/.test(password)) {
    throw ApiError.badRequest('Password must be at least 8 characters and include a letter and a number');
  }
  if (tooLong(password)) throw ApiError.badRequest('Password must be at most 72 bytes');
}

export const toSafeUser = ({ _id, name, email, createdAt }) => ({ _id, name, email, createdAt });

export async function registerUser({ name, email, password }, { model = User } = {}) {
  requireStrings({ name, email, password });
  const cleanName = name.trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    throw ApiError.badRequest('Name must be between 2 and 100 characters');
  }
  const cleanEmail = normalizeEmail(email);
  checkPasswordStrength(password);

  const taken = () => ApiError.conflict('Email is already registered');
  if (await model.exists({ email: cleanEmail })) throw taken();

  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    return toSafeUser(await model.create({ name: cleanName, email: cleanEmail, password: hash }));
  } catch (err) {
    if (err?.code === 11000) throw taken(); // concurrent registration
    throw err;
  }
}

export async function authenticateUser({ email, password }, { model = User } = {}) {
  requireStrings({ email, password });
  const cleanEmail = normalizeEmail(email);

  const user = await model.findOne({ email: cleanEmail }).select('+password');
  const matches = await bcrypt.compare(password, user?.password ?? (await getDummyHash()));
  if (!user || !matches || tooLong(password)) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  return toSafeUser(user);
}

export async function getProfile(userId, { model = User } = {}) {
  const user = await model.findById(userId);
  if (!user) throw ApiError.unauthorized('User no longer exists');
  return toSafeUser(user);
}
