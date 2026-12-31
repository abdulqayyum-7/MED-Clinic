import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { ApiError } from '@/lib/api/error';
import { apiRequest } from '@/lib/api/server';
import type { LoginResult } from '@/lib/api/types';
import { CORRELATION_HEADER } from '@/lib/correlation';

// Matches the lifetime of the access token issued by the API.
const SESSION_SECONDS = 12 * 60 * 60;

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: SESSION_SECONDS },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'Username and password',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, request) {
        try {
          const { accessToken, user } = await apiRequest<LoginResult>('/auth/login', {
            method: 'POST',
            body: { username: credentials?.username, password: credentials?.password },
            correlationId: request.headers?.[CORRELATION_HEADER],
          });
          return { ...user, accessToken };
        } catch (error) {
          // The sign-in form shows this message to the user.
          throw new Error(error instanceof ApiError ? error.message : 'Sign-in failed. Please try again.');
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (!user) return token;
      return {
        ...token,
        username: user.username,
        role: user.role,
        accessToken: user.accessToken,
        accessTokenExpiresAt: Date.now() + SESSION_SECONDS * 1000,
      };
    },
    // The access token is left out on purpose: it stays in the HTTP-only cookie.
    session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.sub ?? '',
        username: token.username,
        role: token.role,
      };
      return session;
    },
  },
};
