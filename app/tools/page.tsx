import type { Metadata } from 'next';
import ToolsHubClient from '@/components/ToolsHubClient';

export const metadata: Metadata = {
  title: 'Robinhood Chain Tools — AI Token Audit, Gas Calculator & MetaMask Setup',
  description:
    'Interactive Robinhood Chain (Chain ID 4663) developer and trader toolkit: 1-click MetaMask network setup, live RPC latency monitor, AI smart contract security auditor, gas fee USD calculator, and token approval inspector.',
  alternates: { canonical: 'https://www.hood-chain.com/tools' },
};

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ audit?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: 760, marginBottom: '2.25rem' }}>
        <div
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: 'var(--primary)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '0.4rem',
          }}
        >
          HoodScan Interactive Toolkit
        </div>
        <h1 style={{ fontSize: '2.1rem', fontWeight: 800, margin: '0 0 0.6rem', lineHeight: 1.2 }}>
          Robinhood Chain Trader &amp; Builder Tools
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '1rem', lineHeight: 1.65, margin: 0 }}>
          Free, read-only utilities powered by live Robinhood Chain Mainnet RPC and Blockscout APIs
          — audit any ERC-20 contract, estimate USD gas costs, check token approvals, or add Chain
          ID 4663 to your wallet in one click.
        </p>
      </div>

      <ToolsHubClient initialAuditAddress={sp?.audit || ''} />
    </div>
  );
}
