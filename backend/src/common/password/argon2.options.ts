import argon2 from 'argon2';

// Argon2id with OWASP's minimum parameters (19 MiB, 2 passes, 1 lane), as in doodle-dough.
export const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;
