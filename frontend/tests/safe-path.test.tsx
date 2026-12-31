import { safePath } from '@/components/auth/sign-in';

jest.mock('next-auth/react', () => ({ getSession: jest.fn(), signIn: jest.fn() }));

describe('safePath', () => {
  it('keeps paths on this site', () => {
    expect(safePath('/dashboard?slot=abc')).toBe('/dashboard?slot=abc');
  });

  it.each([null, '', 'https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', 'javascript:alert(1)'])(
    'rejects %j',
    (value) => expect(safePath(value)).toBeNull(),
  );
});
