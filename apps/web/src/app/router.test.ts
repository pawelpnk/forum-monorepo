import { describe, expect, it } from 'vitest';
import { router } from './router';

describe('router legal routes', () => {
  it('registers public legal and contact routes', () => {
    expect(router.routesByPath).toHaveProperty('/terms');
    expect(router.routesByPath).toHaveProperty('/privacy');
    expect(router.routesByPath).toHaveProperty('/contact');
  });
});
