import Link from 'next/link';
import HomepageFooterBadge from '@/components/HomepageFooterBadge';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', marginTop: 'auto', padding: '2rem 1.5rem' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 24, height: 24, background: 'var(--primary)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 10, color: '#fff' }}>
            HS
          </div>
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>HoodScan</span>
          <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>— Robinhood Chain Explorer</span>
        </div>

        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
          {[
            ['Tools & Audit', '/tools'],
            ['Watchlist', '/watchlist'],
            ['Learn', '/learn'],
            ['About', '/about'],
            ['Blocks', '/blocks'],
            ['Tokens', '/tokens'],
            ['Transactions', '/txs'],
            ['Wallet', '/wallet'],
            ['Partners', '/partners'],
            ['Privacy Policy', '/privacy'],
            ['Terms', '/terms'],
            ['Contact', '/contact'],
          ].map(([label, href]) => (
            <Link key={href} href={href} style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
              {label}
            </Link>
          ))}
        </nav>

        <p style={{ color: 'var(--muted)', fontSize: '0.78rem', margin: 0 }}>
          © {new Date().getFullYear()} HoodScan. Independent Robinhood Chain explorer — not affiliated with Robinhood Markets, Inc. Data provided for informational purposes only.
        </p>

        <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: '0.85rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.9rem', fontSize: '0.8rem', color: 'var(--muted)' }}>
            <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>More Finance Tools:</span>
            <a
              href="https://umoney.me"
              target="_blank"
              rel="noopener"
              style={{ color: 'var(--muted)', textDecoration: 'underline', textUnderlineOffset: 3 }}
            >
              UMoney — AI Personal Finance &amp; Tax
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://www.paycheckscalculator.org"
              target="_blank"
              rel="noopener"
              style={{ color: 'var(--muted)', textDecoration: 'underline', textUnderlineOffset: 3 }}
            >
              Paycheck Calculator — US Take-Home Pay
            </a>
          </div>

          <HomepageFooterBadge />
        </div>
      </div>
    </footer>
  );
}
