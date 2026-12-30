import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'HoodScan Privacy Policy covering blockchain data indexing, privacy-first analytics, Google AdSense advertising cookies, and user rights.',
  alternates: { canonical: 'https://www.hood-chain.com/privacy' },
};

export default function PrivacyPolicyPage() {
  return (
    <div style={{ maxWidth: 840, margin: '0 auto', padding: '3rem 1.5rem', lineHeight: 1.75 }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Privacy Policy</h1>
      <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
        Last Updated: December 30, 2026
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', fontSize: '0.95rem' }}>
        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>1. Overview</h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            HoodScan (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) operates{' '}
            <strong>hood-chain.com</strong> (and <strong>www.hood-chain.com</strong>), an independent
            blockchain explorer and analytics platform for Robinhood Chain. We are committed to
            protecting visitor privacy and being transparent about how technical, analytics, and
            advertising data are handled.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            2. Public Blockchain Data
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            HoodScan displays publicly available on-chain data (blocks, transactions, smart
            contracts, token metadata, and public wallet addresses) indexed from public Robinhood
            Chain RPC nodes and Blockscout APIs. We do not collect private keys, seed phrases, or
            custodial account credentials, and we never ask visitors to connect a wallet to browse
            explorer pages.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            3. Information We Collect Automatically
          </h2>
          <ul style={{ color: 'var(--muted)', paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <li>
              <strong>Server &amp; Security Logs:</strong> Our edge network (Cloudflare) and server
              infrastructure process IP addresses, User-Agent strings, and request timestamps to
              prevent DDoS attacks, abusive scraping, and invalid traffic.
            </li>
            <li>
              <strong>Privacy-First Analytics:</strong> We use self-hosted Umami Analytics to measure
              aggregate pageviews, referrers, and device types without cross-site tracking cookies.
            </li>
            <li>
              <strong>Local Storage:</strong> Recent search queries entered in the explorer search bar
              are stored strictly in your own browser&apos;s local storage and are never uploaded to
              our servers.
            </li>
          </ul>
        </section>

        <section
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '1.25rem 1.5rem',
          }}
        >
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            4. Google AdSense &amp; Third-Party Advertising Cookies
          </h2>
          <p style={{ color: 'var(--muted)', marginBottom: '0.75rem' }}>
            We use <strong>Google AdSense</strong> to display advertisements on select informational
            and analytics pages of HoodScan. Third-party vendors, including Google, use cookies to
            serve ads based on a user&apos;s prior visits to this website or other websites on the
            internet.
          </p>
          <p style={{ color: 'var(--muted)', marginBottom: '0.75rem' }}>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to
            visitors based on their visit to HoodScan and/or other sites on the Internet.
          </p>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            Users may opt out of personalized advertising at any time by visiting{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--primary)', textDecoration: 'underline' }}
            >
              Google Ads Settings
            </a>{' '}
            or opt out of third-party vendor cookie usage via{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--primary)', textDecoration: 'underline' }}
            >
              www.aboutads.info
            </a>
            . For more details, review{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--primary)', textDecoration: 'underline' }}
            >
              How Google uses information from sites or apps that use our services
            </a>
            .
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            5. Your Privacy Rights (GDPR / CCPA / PIPEDA)
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            Depending on your jurisdiction (including the European Economic Area, United Kingdom,
            California, and Canada), you may have rights to access, correct, or delete personal
            information we hold (such as emails you send directly to our support inbox) and to opt
            out of personalized advertising. You can exercise these rights by contacting us via our{' '}
            <Link href="/contact" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
              Contact page
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            6. Changes &amp; Contact
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            We may update this Privacy Policy periodically to reflect operational or regulatory
            changes. Questions regarding privacy or data handling can be directed to{' '}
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
