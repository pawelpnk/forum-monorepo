import { describe, expect, it } from 'vitest';
import { signUpSchema } from './schemas';

function validSignUpValues() {
  return {
    email: 'tester42@example.com',
    username: 'tester42',
    password: 'password123',
    passwordConfirmation: 'password123',
    termsAccepted: true,
  };
}

describe('signUpSchema', () => {
  it('accepts fictional example.com emails with Terms acceptance', () => {
    expect(signUpSchema.safeParse(validSignUpValues()).success).toBe(true);
  });

  it('accepts mixed-case example.com domains', () => {
    const result = signUpSchema.safeParse({
      ...validSignUpValues(),
      email: 'Tester42@Example.COM',
    });

    expect(result.success).toBe(true);
  });

  it('rejects non-example.com email domains', () => {
    const result = signUpSchema.safeParse({
      ...validSignUpValues(),
      email: 'tester42@gmail.com',
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.flatten().fieldErrors).toMatchObject({
      email: ['Use a fictional email address in the example.com domain'],
    });
  });

  it('rejects subdomains of example.com', () => {
    const result = signUpSchema.safeParse({
      ...validSignUpValues(),
      email: 'tester42@sub.example.com',
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.flatten().fieldErrors).toMatchObject({
      email: ['Use a fictional email address in the example.com domain'],
    });
  });

  it('requires Terms acceptance', () => {
    const result = signUpSchema.safeParse({
      ...validSignUpValues(),
      termsAccepted: false,
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.flatten().fieldErrors).toMatchObject({
      termsAccepted: [
        'You must accept the Terms of Use and read the Privacy Policy',
      ],
    });
  });
});
