import LandingPage from '@/components/LandingPage';
import { FAQS } from '@/lib/faqs';
import { pageSeo, getFaqJsonLd, SITE_KEYWORDS } from '@/lib/seo';

const title = 'Qnext — Smart QR Queue & Virtual Token System for Businesses';
const description =
  'Replace waiting lines with smart QR tokens. Customers scan a QR code, join your live virtual queue and get WhatsApp turn alerts — no app download. Free QR kit for salons, clinics, cafes and service centers in India.';

export const metadata = pageSeo({
  path: '/',
  title,
  description,
  keywords: SITE_KEYWORDS,
});

export default function HomePage() {
  const faqJsonLd = getFaqJsonLd(FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <LandingPage />
    </>
  );
}
