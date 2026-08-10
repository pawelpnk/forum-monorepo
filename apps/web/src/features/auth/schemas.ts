import { z } from 'zod';

const EXAMPLE_EMAIL_DOMAIN = 'example.com';
const EMAIL_REQUIRED_MESSAGE = 'Email is required';
const EMAIL_INVALID_MESSAGE = 'Enter a valid email';
const EXAMPLE_EMAIL_MESSAGE =
  'Use a fictional email address in the example.com domain';
const PASSWORD_REQUIRED_MESSAGE = 'Password is required';
const USERNAME_REQUIRED_MESSAGE = 'Username is required';
const USERNAME_MIN_LENGTH_MESSAGE = 'Username must be at least 3 characters';
const PASSWORD_MIN_LENGTH_MESSAGE = 'Password must be at least 8 characters';
const PASSWORD_CONFIRMATION_REQUIRED_MESSAGE =
  'Password confirmation is required';
const TERMS_ACCEPTED_MESSAGE =
  'You must accept the Terms of Use and read the Privacy Policy';
const PASSWORDS_MATCH_MESSAGE = 'Passwords do not match';

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, EMAIL_REQUIRED_MESSAGE)
    .email(EMAIL_INVALID_MESSAGE),
  password: z.string().min(1, PASSWORD_REQUIRED_MESSAGE),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const signUpSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, EMAIL_REQUIRED_MESSAGE)
      .email(EMAIL_INVALID_MESSAGE)
      .refine((email) => emailUsesExampleDomain(email), {
        message: EXAMPLE_EMAIL_MESSAGE,
      }),
    username: z
      .string()
      .trim()
      .min(1, USERNAME_REQUIRED_MESSAGE)
      .min(3, USERNAME_MIN_LENGTH_MESSAGE),
    password: z.string().min(8, PASSWORD_MIN_LENGTH_MESSAGE),
    passwordConfirmation: z
      .string()
      .min(1, PASSWORD_CONFIRMATION_REQUIRED_MESSAGE),
    termsAccepted: z
      .boolean()
      .refine((termsAccepted) => termsAccepted === true, {
        message: TERMS_ACCEPTED_MESSAGE,
      }),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: PASSWORDS_MATCH_MESSAGE,
    path: ['passwordConfirmation'],
  });

export type SignUpFormValues = z.infer<typeof signUpSchema>;

function emailUsesExampleDomain(email: string) {
  const [localPart, domain, extra] = email.toLowerCase().split('@');

  return (
    Boolean(localPart) && domain === EXAMPLE_EMAIL_DOMAIN && extra === undefined
  );
}
