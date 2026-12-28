import type { Metadata } from 'next';

import { company } from '@/company';
import { Address, Mail } from '@/components/address';
import { Page } from '@/components/frame';

export const metadata: Metadata = {
  title: 'Company and contact',
  description: `Clipnap is made by ${company.name}, ${company.city}. How to reach us.`,
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  return (
    <Page
      title="Company and contact"
      lead={
        <p>
          Clipnap is an app made by {company.name}, a limited liability company registered in {company.state},{' '}
          {company.country}.
        </p>
      }>
      <h2>Write to us</h2>
      <p>
        One address for everything: questions, press, trying an early version, privacy requests and problems. Write to{' '}
        <Mail />.
      </p>
      <h2>Company details</h2>
      <dl>
        <div>
          <dt>Legal name</dt>
          <dd>{company.name}</dd>
        </div>
        <div>
          <dt>Registered in</dt>
          <dd>
            {company.state}, {company.country}, on November 13, 2026
          </dd>
        </div>
        <div>
          <dt>Address</dt>
          <dd>
            <Address />
          </dd>
        </div>
        <div>
          <dt>Product</dt>
          <dd>Clipnap, an app for iPhone and Android that is in development</dd>
        </div>
      </dl>
      <h2>Your data</h2>
      <p>
        See what we keep in the <a href="/privacy">privacy policy</a>, or{' '}
        <a href="/data-deletion">have your data deleted</a>.
      </p>
    </Page>
  );
}
