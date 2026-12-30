import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'HoodScan Terms of Service, independent explorer non-affiliation disclosure, data accuracy disclaimer, and acceptable use policy.',
  alternates: { canonical: 'https://www.hood-chain.com/terms' },
};

export default function TermsOfServicePage() {
  return (
    <div style={{ maxWidth: 840, margin: '0 auto', padding: '3rem 1.5rem', lineHeight: 1.75 }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Terms of Service</h1>
      <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
        Last Updated: December 30, 2026
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', fontSize: '0.95rem' }}>
        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            1. Independent Project &amp; Non-Affiliation
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            HoodScan (<strong>hood-chain.com</strong>) is an independent blockchain explorer,
            analytics, and educational resource for Robinhood Chain. HoodScan is{' '}
            <strong>not affiliated with, endorsed by, or sponsored by Robinhood Markets, Inc.</strong>{' '}
            All product names, logos, and trademarks are the property of their respective owners.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            2. Informational Purpose Only — Not Financial Advice
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            All on-chain metrics, token rankings, AI risk summaries, gas fee estimates, and
            educational articles published on HoodScan are provided strictly for informational and
            educational purposes. Nothing on this website constitutes investment, financial, legal,
            or tax advice. Always verify critical transactions directly against an authoritative RPC
            node or smart contract source code before interacting with digital assets.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            3. Acceptable Use &amp; Anti-Scraping Policy
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            You agree not to use automated scrapers, headless browsers, or high-frequency bots to
            crawl disallowed paths (such as <code>/block/</code> or <code>/tx/</code>), disrupt
            service availability, or generate artificial impressions or clicks on advertisements. We
            reserve the right to rate-limit or block abusive IP ranges and autonomous scrapers at our
            edge firewall.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            4. Data Accuracy &amp; Availability
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            While we strive to keep indexed blockchain data accurate and up to date, blockchain
            networks can experience reorganizations, RPC latency, or third-party indexing delays.
            HoodScan is provided &quot;as is&quot; without warranties of any kind.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            5. Contact
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            If you have questions about these Terms or wish to report an issue, please reach out via
            our{' '}
            <Link href="/contact" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
              Contact page
            </Link>{' '}
            or email{' '}
            <a href="mailto:contact@hood-chain.com" style={{ color: 'var(--primary)' }}>
              contact@hood-chain.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
