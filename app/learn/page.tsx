import type { Metadata } from 'next';
import Link from 'next/link';
import { LEARN_GUIDES } from '@/lib/learn-guides';

export const metadata: Metadata = {
  title: 'Learn Robinhood Chain — Guides, Security & On-Chain Analytics',
  description:
    'In-depth educational guides on Robinhood Chain (Chain ID 4663), reading blockchain transactions, gas optimization, ERC-20 security, smart contract verification, and DEX analytics.',
  alternates: { canonical: 'https://www.hood-chain.com/learn' },
};

export default function LearnIndexPage() {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: 760, marginBottom: '2.5rem' }}>
        <div
          style={{
            display: 'inline-block',
            fontSize: '0.75rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--primary)',
            marginBottom: '0.5rem',
          }}
        >
          HoodScan Knowledge Base
        </div>
        <h1 style={{ fontSize: '2.15rem', fontWeight: 800, margin: '0 0 0.75rem', lineHeight: 1.2 }}>
          Learn Robinhood Chain &amp; On-Chain Analytics
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '1.02rem', lineHeight: 1.7, margin: 0 }}>
          Original, practical guides written for traders, researchers, and Solidity builders—covering
          how to interpret blockchain receipts, estimate gas fees, verify smart contracts, and stay
          safe on Robinhood Chain.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {LEARN_GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/learn/${guide.slug}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '1.5rem',
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  marginBottom: '0.75rem',
                  fontSize: '0.75rem',
                }}
              >
                <span
                  style={{
                    color: 'var(--primary)',
                    fontWeight: 700,
                    background: 'rgba(255,79,46,.12)',
                    padding: '0.15rem 0.55rem',
                    borderRadius: 999,
                  }}
                >
                  {guide.category}
                </span>
                <span style={{ color: 'var(--muted)' }}>{guide.readingTime}</span>
              </div>
              <h2
                style={{
                  fontSize: '1.08rem',
                  fontWeight: 700,
                  lineHeight: 1.4,
                  margin: '0 0 0.6rem',
                }}
              >
                {guide.title}
              </h2>
              <p
                style={{
                  color: 'var(--muted)',
                  fontSize: '0.875rem',
                  lineHeight: 1.65,
                  margin: 0,
                }}
              >
                {guide.description}
              </p>
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)' }}>
              Read guide →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
