import type { MetadataRoute } from 'next';

import { site } from '@/company';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/contact', '/privacy', '/terms', '/data-deletion'].map((path) => ({ url: site + path }));
}
