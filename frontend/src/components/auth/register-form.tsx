'use client';

import { type FormEvent, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { request } from '@/lib/api/client';
import { ApiError, errorMessage, type FieldErrors } from '@/lib/api/error';
import { useSignIn } from './use-sign-in';

export function RegisterForm() {
  const signIn = useSignIn();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { name, username, password } = Object.fromEntries(new FormData(event.currentTarget)) as Record<
      'name' | 'username' | 'password',
      string
    >;
    setErrors({});
    setFailure(null);
    setIsPending(true);
    try {
      await request('/api/register', { method: 'POST', body: { name, username, password } });
      const message = await signIn(username, password);
      if (!message) return;
      setFailure(message);
    } catch (error) {
      const isInvalid = error instanceof ApiError && error.status === 422;
      if (isInvalid) setErrors(error.details);
      else if (error instanceof ApiError && error.code === 'USERNAME_TAKEN') setErrors({ username: error.message });
      else setFailure(errorMessage(error));
    }
    setIsPending(false);
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      {failure && <Alert tone="error">{failure}</Alert>}
      <TextField id="name" name="name" label="Full name" autoComplete="name" error={errors.name} />
      <TextField
        id="username"
        name="username"
        label="Username"
        hint="At least 3 letters or numbers. You will sign in with this."
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.username}
      />
      <TextField
        id="password"
        name="password"
        type="password"
        label="Password"
        hint="At least 8 characters."
        autoComplete="new-password"
        error={errors.password}
      />
      <Button type="submit" isPending={isPending}>
        {isPending ? 'Creating account' : 'Create account'}
      </Button>
    </form>
  );
}
