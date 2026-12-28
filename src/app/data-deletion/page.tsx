import type { Metadata } from 'next';

import { Mail } from '@/components/address';
import { Page } from '@/components/frame';

export const metadata: Metadata = {
  title: 'Delete your data',
  description: 'How to have your Clipnap account, or only your Instagram connection, deleted.',
  alternates: { canonical: '/data-deletion' },
};

export default function DataDeletion() {
  return (
    <Page
      title="Delete your data"
      lead={<p>Send us one email and we delete your Clipnap account and everything we keep with it. It is free, and you do not have to say why.</p>}>
      <h2>Delete your account</h2>
      <ol>
        <li>
          Write to <Mail subject="Delete my Clipnap account" /> with the subject “Delete my Clipnap account”.
        </li>
        <li>Send it from the email address you use to sign in to Clipnap. That is how we know the account is yours.</li>
        <li>We delete the account as soon as we can, at the latest within 30 days, and confirm it by email.</li>
      </ol>
      <p>
        If you no longer have that email address, write anyway and tell us your Instagram username. We will ask you for
        another way to show that the account is yours.
      </p>
      <h2>What we delete</h2>
      <ul>
        <li>your email address, name, settings and goals</li>
        <li>your profiles in Clipnap</li>
        <li>your Instagram connection: the account number, the username, the permissions and the access key</li>
      </ul>
      <p>
        Copies in backups disappear within another 30 days. We keep our emails with you about the request for up to one
        year, so that we can show we did what you asked. Posts that are already on Instagram stay there until you delete
        them on Instagram.
      </p>
      <h2>Delete only the Instagram connection</h2>
      <ol>
        <li>
          Write to <Mail subject="Disconnect my Instagram" /> with the subject “Disconnect my Instagram”. We delete the
          connection and the access key, and your Clipnap account stays.
        </li>
        <li>
          To cut off our access right away, remove Clipnap in your Instagram or Facebook settings as well. Look for
          “Apps and websites” or “Business integrations”.
        </li>
      </ol>
      <p>Removing Clipnap there stops our access, but it does not delete what we saved. For that, send the email.</p>
      <h2>Later, in the app</h2>
      <p>
        We are building buttons for both of these into the app’s settings. Until they are there, email is the way. Read
        more about what we keep in the <a href="/privacy">privacy policy</a>.
      </p>
    </Page>
  );
}
