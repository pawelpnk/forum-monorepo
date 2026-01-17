import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { StatusChecker } from './StatusChecker';

beforeEach(() => {
  vi.restoreAllMocks();
});

test('shows loading first', () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    () => new Promise(() => {}) as any,
  );

  render(<StatusChecker />);

  expect(screen.getByLabelText('status')).toHaveTextContent('Loading');
});

test('shows OK when api returns ok:true', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ ok: true }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  render(<StatusChecker />);

  expect(await screen.findByText('OK')).toBeInTheDocument();
});

test('shows Error when api returns non-200', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    status: 403,
    json: async () => ({ ok: false }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  render(<StatusChecker />);

  expect(await screen.findByText('Error')).toBeInTheDocument();
});
