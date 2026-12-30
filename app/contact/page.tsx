import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Contact HoodScan',
  description:
    'Contact the HoodScan team for token metadata updates, smart contract verification inquiries, data corrections, or partnership requests.',
  alternates: { canonical: 'https://www.hood-chain.com/contact' },
};

export default function ContactPage() {
  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '3rem 1.5rem', lineHeight: 1.75 }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>
        Contact HoodScan
      </h1>
      <p style={{ color: 'var(--muted)', fontSize: '1.05rem', marginBottom: '2rem' }}>
        Have a question about on-chain data, token logo updates, smart contract verification,
        editorial guides, or partnerships on Robinhood Chain? Reach our team directly below.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '1.5rem',
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            General &amp; Data Inquiries
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
            Token metadata updates, bug reports, or privacy requests.
          </p>
          <a
            href="mailto:contact@hood-chain.com"
            style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.92rem' }}
          >
            contact@hood-chain.com
          </a>
        </div>

        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '1.5rem',
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Ecosystem &amp; Partnerships
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
            DEX integrations, developer tooling, or ecosystem listings.
          </p>
          <Link
            href="/partners"
            style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.92rem' }}
          >
            View Partner Directory →
          </Link>
        </div>
      </div>

      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '1.5rem',
          fontSize: '0.88rem',
          color: 'var(--muted)',
        }}
      >
        <strong style={{ color: 'var(--foreground)' }}>Response Time &amp; Security Notice:</strong>{' '}
        We typically respond within 1–2 business days. Please note that HoodScan is an independent,
        read-only blockchain explorer—we cannot reverse blockchain transactions, recover lost
        wallets, or access user funds. Never share your seed phrase or private key with anyone.
      </div>
    </div>
  );
}
