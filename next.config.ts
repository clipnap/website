import type { NextConfig } from 'next';

// GitHub Pages serves files only, so every page is written out as plain HTML.
const config: NextConfig = { output: 'export', images: { unoptimized: true } };
export default config;
