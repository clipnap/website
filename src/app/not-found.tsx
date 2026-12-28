import type { Metadata } from 'next';

import { Page } from '@/components/frame';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Page title="This part was cut" lead={<p>There is no page at this address.</p>}>
      <p className="mt-6">
        <a href="/">Go to the first page</a>
      </p>
    </Page>
  );
}
