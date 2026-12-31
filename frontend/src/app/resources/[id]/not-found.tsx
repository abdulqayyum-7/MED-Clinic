import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button';
import { MessagePage } from '@/components/ui/message-page';

export default function SlotNotFound() {
  return (
    <MessagePage
      title="We could not find that clinic slot"
      actions={
        <Link href="/resources" className={buttonStyles()}>
          See all clinic slots
        </Link>
      }
    >
      The clinic may have withdrawn it, or the link may be incomplete. Current times are in the timetable.
    </MessagePage>
  );
}
