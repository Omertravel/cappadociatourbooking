import type {Metadata} from 'next';
import {UnsubscribeContent} from '../../components/UnsubscribeContent';

export const metadata: Metadata = {
  title: 'Unsubscribe | Cappadocia Tour Booking',
  robots: {index: false, follow: false},
  // The signed token must not leak to other sites through the Referer header.
  referrer: 'no-referrer',
};

export default function UnsubscribePage() {
  return <UnsubscribeContent />;
}
