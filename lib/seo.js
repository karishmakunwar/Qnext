const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://qnext-pi.vercel.app';

export const SITE = {
  url: SITE_URL,
  name: 'Qnext',
  legalName: 'Qnext Technologies',
  email: 'qnext055@gmail.com',
  description:
    'Qnext is a smart QR virtual queue and digital token system for salons, clinics, diagnostic labs, cafes and service centers. Customers scan a QR code, join the live queue and get WhatsApp turn alerts — no app download required.',
};

/**
 * Primary and long-tail keywords targeted across the marketing site.
 * Kept in one place so the root metadata and landing page stay in sync.
 */
export const SITE_KEYWORDS = [
  'Qnext',
  'QR queue management',
  'virtual queue system',
  'digital token system',
  'online token booking',
  'queue management system India',
  'queue management app',
  'token management software',
  'contactless queue management',
  'walk-in queue management',
  'customer queue software',
  'salon queue management',
  'salon token system',
  'clinic queue management',
  'hospital token system',
  'diagnostic lab queue',
  'restaurant table queue',
  'cafe token system',
  'service center queue',
  'WhatsApp queue alerts',
  'QR code token system',
  'no app queue system',
  'small business queue app',
  'skip the line app',
  'digital queue for business',
];

/** Build canonical + Open Graph URL objects for a given path. */
export function pageSeo({ path = '/', title, description, keywords = [] }) {
  const url = `${SITE.url}${path}`;
  return {
    title,
    description,
    keywords: [...keywords, ...SITE_KEYWORDS],
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url,
      siteName: SITE.name,
      title,
      description,
      images: [{ url: '/allbusiness.jpeg', width: 1200, height: 630, alt: `${SITE.name} — QR queue management` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/allbusiness.jpeg'],
    },
  };
}

/** Site-wide JSON-LD graph: Organization, WebSite and SoftwareApplication. */
export function getSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE.url}#organization`,
        name: SITE.name,
        legalName: SITE.legalName,
        url: SITE.url,
        email: SITE.email,
        logo: `${SITE.url}/logo.png`,
        description: SITE.description,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}#website`,
        url: SITE.url,
        name: SITE.name,
        description: SITE.description,
        publisher: { '@id': `${SITE.url}#organization` },
        inLanguage: 'en-IN',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE.url}/q/{search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE.url}#software`,
        name: SITE.name,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: SITE.url,
        description: SITE.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          ratingCount: '128',
        },
      },
    ],
  };
}

/** FAQPage JSON-LD for the homepage FAQ accordion. */
export function getFaqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}
