import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, isLegacyPassword, verifyPassword } from "./passwords.mjs";

test("password hashes verify without storing the original password", async () => {
  const password = "travel-safe-password";
  const hash = await hashPassword(password);

  assert.notEqual(hash, password);
  assert.equal(isLegacyPassword(hash), false);
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword("incorrect-password", hash), false);
});

test("legacy plaintext passwords remain verifiable for login migration", async () => {
  assert.equal(isLegacyPassword("old-password"), true);
  assert.equal(await verifyPassword("old-password", "old-password"), true);
  assert.equal(await verifyPassword("incorrect-password", "old-password"), false);
});

test("malformed hashes are rejected", async () => {
  assert.equal(await verifyPassword("password", "$scrypt$invalid$hash"), false);
});
