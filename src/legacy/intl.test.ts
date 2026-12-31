import { describe, expect, it } from 'vitest';
import { ShortRelativeTime, usDateParts } from './intl';

describe('the Intl stand-ins for Chromium 53', () => {
  it('words past times in the two languages', () => {
    expect(new ShortRelativeTime('en').format(-5, 'minute')).toBe('5 min. ago');
    expect(new ShortRelativeTime('en').format(-1, 'day')).toBe('1 day ago');
    expect(new ShortRelativeTime('de').format(-2, 'hour')).toBe('vor 2 Std.');
    expect(new ShortRelativeTime('de').format(-3, 'day')).toBe('vor 3 Tagen');
  });

  it('splits an en-US date into its parts', () => {
    const parts = Object.fromEntries(usDateParts('12/31/2026').map((p) => [p.type, p.value]));
    expect(parts).toMatchObject({ year: '2026', month: '12', day: '31' });
  });
});
