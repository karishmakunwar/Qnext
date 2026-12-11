import { SITE } from '@/lib/seo';

async function getBusiness(slug) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key || !slug) return null;

  try {
    const res = await fetch(
      `${base}/rest/v1/businesses?select=name,slug,category,services&slug=eq.${encodeURIComponent(
        slug
      )}&limit=1`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: 300 },
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows?.[0] || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const business = await getBusiness(slug);

  if (!business) {
    return {
      title: 'Join the Queue Online | Qnext',
      description: 'Scan the QR code to grab your digital token and track your live queue position with Qnext.',
      alternates: { canonical: `/q/${slug}` },
      robots: { index: false, follow: true },
    };
  }

  const title = `${business.name} — Join the Virtual Queue Online`;
  const description = `Join the live queue at ${business.name} without waiting in line. Scan the QR code, get your digital token and receive WhatsApp turn alerts. Powered by Qnext.`;

  return {
    title,
    description,
    keywords: [
      business.name,
      `${business.name} queue`,
      `${business.name} token`,
      'join virtual queue',
      'digital token',
      'Qnext',
    ],
    alternates: { canonical: `/q/${slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: `${SITE.url}/q/${slug}`,
      siteName: SITE.name,
      title,
      description,
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

export default function JoinQueueLayout({ children }) {
  return children;
}
