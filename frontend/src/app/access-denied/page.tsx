import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button';
import { MessagePage } from '@/components/ui/message-page';

export const metadata: Metadata = { title: 'Staff only', robots: { index: false } };

export default function AccessDeniedPage() {
  return (
    <MessagePage
      title="The staff desk is for clinic staff"
      actions={
        <Link href="/dashboard" className={buttonStyles()}>
          Go to my appointments
        </Link>
      }
    >
      You are signed in with a student account. To use the staff desk, sign out and sign in with a staff account.
    </MessagePage>
  );
}
