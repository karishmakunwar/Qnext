import { SITE } from '@/lib/seo';

export default function manifest() {
  return {
    name: `${SITE.name} — Smart QR Queue & Virtual Token System`,
    short_name: SITE.name,
    description: SITE.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#f8fafc',
    theme_color: '#2563eb',
    icons: [
      {
        src: '/logo.png',
        sizes: 'any',
        type: 'image/png',
      },
    ],
  };
}
