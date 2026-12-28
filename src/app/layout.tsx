import type { Metadata, Viewport } from 'next';
import { Archivo, Figtree } from 'next/font/google';

import { Smooth } from '@/components/smooth';
import { company, site } from '@/company';
import './globals.css';

// Next copies the font files into the site, so visitors' browsers never contact Google.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });
const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' });

const description =
  'Clipnap tells you what to post, edits your videos and photos, writes the captions and posts them. Coming soon for iPhone and Android.';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'Clipnap: you film, it does the rest', template: '%s | Clipnap' },
  description,
  alternates: { canonical: '/' },
  openGraph: { siteName: 'Clipnap', type: 'website', description },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#1b1320' };

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Clipnap',
  legalName: company.name,
  url: site,
  email: company.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: company.street,
    addressLocality: 'Sheridan',
    addressRegion: 'WY',
    postalCode: '82801',
    addressCountry: 'US',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${figtree.variable}`}>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-plum">
          Skip to the content
        </a>
        {children}
        <Smooth />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      </body>
    </html>
  );
}
