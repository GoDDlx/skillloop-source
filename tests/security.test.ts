import { describe, expect, it } from 'vitest';
import { hashToken, newOpaqueToken } from '@/lib/security';
import { registerSchema, resetSchema } from '@/lib/validation';
import { hasRole } from '@/lib/authorization';
import { currentStreak } from '@/lib/streak';

describe('opaque security tokens', () => {
  it('generates high-entropy URL-safe tokens and stores a one-way digest', () => {
    const token = newOpaqueToken();
    expect(token).toMatch(/^[\w-]{40,}$/);
    expect(hashToken(token)).not.toBe(token);
    expect(hashToken(token)).toHaveLength(64);
    expect(newOpaqueToken()).not.toBe(token);
  });
});

describe('input validation', () => {
  it('requires a strong password and accepted terms at registration', () => {
    const base = { name: 'Learner Name', username: 'Learn_01', email: 'LEARNER@example.com', password: 'StrongPass123', terms: true };
    expect(registerSchema.safeParse(base).success).toBe(true);
    expect(registerSchema.parse(base).username).toBe('learn_01');
    expect(registerSchema.safeParse({ ...base, terms: false }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: 'weak' }).success).toBe(false);
  });
  it('rejects short reset tokens and weak passwords', () => {
    expect(resetSchema.safeParse({ token: 'short', password: 'Weak' }).success).toBe(false);
  });
});

describe('server role grants', () => {
  it('grants admin access broadly but does not let students self-escalate', () => {
    expect(hasRole('ADMIN', 'MODERATOR')).toBe(true);
    expect(hasRole('STUDENT', 'ADMIN')).toBe(false);
    expect(hasRole('INSTRUCTOR', 'STUDENT')).toBe(true);
  });
});


describe('learning streak calculation',()=>{
  it('counts consecutive unique local days and tolerates a missed current day',()=>{
    const now=new Date('2026-12-05T12:00:00.000Z');
    expect(currentStreak([new Date('2026-12-05T06:00:00Z'),new Date('2026-12-04T08:00:00Z'),new Date('2026-12-04T09:00:00Z')],now,'UTC')).toBe(2);
    expect(currentStreak([new Date('2026-12-04T08:00:00Z')],now,'UTC')).toBe(1);
    expect(currentStreak([],now,'UTC')).toBe(0);
  });
});
