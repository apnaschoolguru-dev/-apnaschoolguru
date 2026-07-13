import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { seedUsers } from "./data.js";
import { User } from "./models/User.js";

const jwtSecret = process.env.JWT_SECRET || "dev-only-apnagurukul-secret";
const memoryUsers = await Promise.all(
  seedUsers.map(async (user) => ({
    ...user,
    passwordHash: await bcrypt.hash(user.password, 10),
    password: undefined
  }))
);

let useMongo = false;

export function setAuthMongoMode(value) {
  useMongo = value;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    identityId: user.identityId,
    childIdentityIds: user.childIdentityIds || [],
    memberships: user.memberships || []
  };
}

function sign(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: "8h" });
}

async function findUserByEmail(email) {
  const normalizedEmail = email.toLowerCase();
  if (useMongo) {
    return User.findOne({ email: normalizedEmail }).lean();
  }
  return memoryUsers.find((user) => user.email === normalizedEmail);
}

async function findUserById(id) {
  const memoryUser = memoryUsers.find((user) => user.id === id);
  if (useMongo) {
    return (await User.findOne({ id }).lean()) || memoryUser;
  }
  return memoryUser;
}

function findSeedUserByEmail(email) {
  return memoryUsers.find((user) => user.email === String(email || "").toLowerCase());
}

export async function loginUser(email, password) {
  const user = await findUserByEmail(email);
  const seedUser = findSeedUserByEmail(email);
  if (!user && seedUser) {
    const seedOk = await bcrypt.compare(password, seedUser.passwordHash);
    return seedOk ? { token: sign(seedUser), user: publicUser(seedUser) } : null;
  }

  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (ok) return { token: sign(user), user: publicUser(user) };

  if (seedUser) {
    const seedOk = await bcrypt.compare(password, seedUser.passwordHash);
    if (seedOk) return { token: sign(seedUser), user: publicUser(seedUser) };
  }

  return null;
}

export async function registerUser(input) {
  const email = String(input.email || "").trim().toLowerCase();
  const role = input.role || "student";
  const institutionId = input.institutionId || "cmr-engg";
  const existing = await findUserByEmail(email);
  if (existing) {
    const error = new Error("Email is already registered");
    error.status = 409;
    throw error;
  }

  const user = {
    id: `user-${Date.now()}`,
    name: String(input.name || "").trim(),
    email,
    passwordHash: await bcrypt.hash(String(input.password || ""), 10),
    identityId: input.identityId,
    childIdentityIds: input.childIdentityId ? [input.childIdentityId] : [],
    memberships: [{ institutionId, role }]
  };

  if (useMongo) {
    await User.create(user);
  } else {
    memoryUsers.push(user);
  }

  return { token: sign(user), user: publicUser(user) };
}

export async function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Missing auth token" });

  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = await findUserById(payload.sub);
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    req.user = publicUser(user);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired auth token" });
  }
}
