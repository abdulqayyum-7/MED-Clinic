'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition } from 'react';
import { Button, buttonStyles } from '@/components/ui/button';
import { MessagePage } from '@/components/ui/message-page';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const router = useRouter();
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <MessagePage
      title="This page could not be loaded"
      actions={
        <>
          <Button onClick={retry}>Try again</Button>
          <Link href="/" className={buttonStyles({ variant: 'secondary' })}>
            Go to the home page
          </Link>
        </>
      }
    >
      The booking service did not respond. Your appointments are safe. Wait a moment, then try again.
    </MessagePage>
  );
}
