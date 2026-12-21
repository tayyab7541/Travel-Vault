import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, KEY_LENGTH);
  return `$scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export function isLegacyPassword(storedPassword) {
  return !storedPassword.startsWith("$scrypt$");
}

export async function verifyPassword(password, storedPassword) {
  if (isLegacyPassword(storedPassword)) {
    return password === storedPassword;
  }

  const [, algorithm, saltHex, keyHex] = storedPassword.split("$");
  if (
    algorithm !== "scrypt" ||
    !/^[a-f0-9]{32}$/i.test(saltHex || "") ||
    !/^[a-f0-9]{128}$/i.test(keyHex || "")
  ) {
    return false;
  }

  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await scrypt(password, Buffer.from(saltHex, "hex"), KEY_LENGTH);
  return timingSafeEqual(actualKey, expectedKey);
}
