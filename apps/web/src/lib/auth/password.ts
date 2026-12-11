import "server-only";

import {
  scrypt,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

function deriveKey(
  password: string,
  salt: string
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      {
        N: 32768,
        r: 8,
        p: 3,
        maxmem: 128 * 1024 * 1024,
      },
      (error, key) => {
        if (error) reject(error);
        else resolve(key);
      }
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");

  const key = await deriveKey(password, salt);

  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
) {
  const [salt, hash] = storedHash.split(":");

  if (
    !salt ||
    !hash ||
    !/^[a-f0-9]{32}$/.test(salt) ||
    !/^[a-f0-9]{128}$/.test(hash)
  ) {
    return false;
  }

  const expected = Buffer.from(hash, "hex");

  const actual = await deriveKey(password, salt);

  return timingSafeEqual(expected, actual);
}
