import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button';
import { MessagePage } from '@/components/ui/message-page';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <MessagePage
      title="This page does not exist"
      actions={
        <>
          <Link href="/resources" className={buttonStyles()}>
            Find a clinic slot
          </Link>
          <Link href="/" className={buttonStyles({ variant: 'secondary' })}>
            Go to the home page
          </Link>
        </>
      }
    >
      Check the address for a typing mistake, or start again from one of these pages.
    </MessagePage>
  );
}
