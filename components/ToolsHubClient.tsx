'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface GasData {
  latestBlock: number | null;
  gasPriceGwei: string;
  latencyMs: number;
}

interface AuditCheck {
  key: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

interface AuditResult {
  address: string;
  isContract: boolean;
  nativeBalance: string;
  token: { name: string; symbol: string; holders: number } | null;
  contractName: string | null;
  score: number;
  level: 'Low' | 'Medium' | 'High';
  concentration: { top1: number; top5: number; top10: number };
  checks: AuditCheck[];
}

interface ApprovalTx {
  hash: string;
  to: string | null;
  method: string;
  timestamp: number;
  status: string;
}

const cardStyle: React.CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  padding: '1.5rem',
};

export default function ToolsHubClient({ initialAuditAddress = '' }: { initialAuditAddress?: string }) {
  // 1. MetaMask + RPC Tester
  const [walletStatus, setWalletStatus] = useState('');
  const [gasData, setGasData] = useState<GasData | null>(null);
  const [pinging, setPinging] = useState(false);

  // 2. Gas Calculator
  const [ethUsdPrice, setEthUsdPrice] = useState('3200');
  const [customGasUnits, setCustomGasUnits] = useState('180000');

  // 3. AI Token & Contract Security Auditor
  const [auditAddr, setAuditAddr] = useState(initialAuditAddress);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);

  // 4. Approval Inspector
  const [approvalAddr, setApprovalAddr] = useState('');
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [approvals, setApprovals] = useState<ApprovalTx[] | null>(null);
  const [approvalError, setApprovalError] = useState('');

  const pingRpc = async () => {
    setPinging(true);
    try {
      const r = await fetch('/api/tools/gas');
      const j = await r.json();
      if (j.ok) {
        setGasData({
          latestBlock: j.latestBlock,
          gasPriceGwei: String(j.gasPriceGwei || '0.01'),
          latencyMs: j.latencyMs,
        });
      }
    } finally {
      setPinging(false);
    }
  };

  useEffect(() => {
    void pingRpc();
  }, []);

  useEffect(() => {
    if (initialAuditAddress && /^0x[a-fA-F0-9]{40}$/.test(initialAuditAddress)) {
      void runAudit(initialAuditAddress);
    }
  }, [initialAuditAddress]);

  const handleAddMetaMask = async () => {
    setWalletStatus('');
    const eth = (window as unknown as { ethereum?: { request: (args: unknown) => Promise<unknown> } }).ethereum;
    if (!eth) {
      setWalletStatus('No Web3 wallet extension detected. Install MetaMask or Rabby, then click again.');
      return;
    }
    try {
      await eth.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: '0x1237', // 4663
            chainName: 'Robinhood Chain Mainnet',
            nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
            rpcUrls: ['https://rpc.mainnet.chain.robinhood.com'],
            blockExplorerUrls: ['https://www.hood-chain.com'],
          },
        ],
      });
      setWalletStatus('✓ Robinhood Chain (Chain ID 4663) added to your wallet!');
    } catch (err) {
      setWalletStatus(err instanceof Error ? err.message : 'Wallet request cancelled.');
    }
  };

  const runAudit = async (targetAddr?: string) => {
    const addr = (targetAddr ?? auditAddr).trim();
    setAuditError('');
    if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
      setAuditError('Please enter a valid 42-character 0x Robinhood Chain contract or token address.');
      return;
    }
    setAuditLoading(true);
    try {
      const r = await fetch(`/api/tools/audit?address=${encodeURIComponent(addr)}`);
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Audit failed');
      setAuditResult(j);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Failed to run security audit.');
    } finally {
      setAuditLoading(false);
    }
  };

  const runApprovalCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setApprovalError('');
    const addr = approvalAddr.trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
      setApprovalError('Enter a valid 0x wallet address.');
      return;
    }
    setApprovalLoading(true);
    try {
      const r = await fetch(`/api/tools/audit?mode=approvals&address=${encodeURIComponent(addr)}`);
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Failed to scan approvals');
      setApprovals(j.approvals || []);
    } catch (err) {
      setApprovalError(err instanceof Error ? err.message : 'Failed to scan approvals.');
    } finally {
      setApprovalLoading(false);
    }
  };

  const downloadAuditCard = () => {
    if (!auditResult) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1200, 675);
    grad.addColorStop(0, '#0b0f19');
    grad.addColorStop(1, '#111827');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 675);

    ctx.fillStyle = '#ff4f2e';
    ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('HOODSCAN · AI TOKEN SECURITY AUDIT (ROBINHOOD CHAIN)', 60, 74);

    const title = auditResult.token
      ? `${auditResult.token.name} (${auditResult.token.symbol})`
      : auditResult.contractName || 'Smart Contract Audit';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(title.slice(0, 32), 60, 145);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '22px monospace';
    ctx.fillText(auditResult.address, 60, 190);

    // Score circle
    const scoreColor =
      auditResult.score >= 75 ? '#10b981' : auditResult.score >= 50 ? '#f59e0b' : '#ef4444';
    ctx.strokeStyle = scoreColor;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(1030, 160, 82, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(auditResult.score), 1030, 174);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = scoreColor;
    ctx.fillText(`${auditResult.level.toUpperCase()} RISK`, 1030, 208);
    ctx.textAlign = 'left';

    // Checks
    auditResult.checks.slice(0, 5).forEach((chk, i) => {
      const y = 265 + i * 68;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath();
      ctx.roundRect(60, y - 34, 1080, 54, 12);
      ctx.fill();

      ctx.fillStyle = chk.status === 'pass' ? '#10b981' : chk.status === 'warn' ? '#f59e0b' : '#ef4444';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(chk.status.toUpperCase(), 82, y);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(chk.label, 175, y);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '18px sans-serif';
      ctx.fillText(chk.detail.slice(0, 62), 470, y);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Audited live on www.hood-chain.com/tools', 60, 635);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `hoodscan-audit-${auditResult.address.slice(0, 10)}.png`;
    a.click();
  };

  const gweiNum = Number.parseFloat(gasData?.gasPriceGwei || '0.01') || 0.01;
  const ethPriceNum = Number.parseFloat(ethUsdPrice) || 3200;
  const calcCost = (units: number) => {
    const eth = (units * gweiNum) / 1e9;
    const usd = eth * ethPriceNum;
    return { eth: eth.toFixed(7), usd: usd < 0.0001 ? '<$0.0001' : `$${usd.toFixed(4)}` };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Tool 1: One-Click MetaMask + Live RPC Ping */}
      <section style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
              Network Setup &amp; Health
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0.4rem' }}>
              1-Click Add Robinhood Chain (Chain ID 4663) to MetaMask
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: 0 }}>
              Connect your EVM wallet to Robinhood Chain Mainnet in one click and test real-time RPC latency.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleAddMetaMask}
              style={{
                padding: '0.6rem 1.15rem',
                borderRadius: 8,
                border: 'none',
                background: 'var(--primary)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              🦊 Add Robinhood Chain to Wallet
            </button>
            <button
              type="button"
              onClick={() => void pingRpc()}
              disabled={pinging}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--surface-2)',
                color: 'var(--foreground)',
                fontWeight: 600,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              {pinging ? 'Pinging RPC...' : '↻ Test RPC Latency'}
            </button>
          </div>
        </div>

        {walletStatus && (
          <div style={{ marginTop: '0.85rem', fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
            {walletStatus}
          </div>
        )}

        <div
          style={{
            marginTop: '1.25rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {[
            ['Chain ID', '4663 (0x1237)'],
            ['Latest Block', gasData?.latestBlock ? `#${gasData.latestBlock.toLocaleString()}` : 'Loading...'],
            ['Live Gas Price', gasData ? `${gasData.gasPriceGwei} Gwei` : 'Loading...'],
            ['RPC Latency', gasData ? `${gasData.latencyMs} ms` : 'Loading...'],
          ].map(([k, v]) => (
            <div key={k} style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '0.85rem', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{k}</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, fontFamily: 'monospace', marginTop: 4 }}>{v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Tool 2: AI Token & Contract Security Auditor + Shareable Card */}
      <section id="token-audit" style={cardStyle}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
            AI Security Scanner
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0.4rem' }}>
            AI Token &amp; Smart Contract Audit + Shareable X Card
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: 0 }}>
            Paste any Robinhood Chain 0x token or contract address to scan Solidity source verification, mint/blacklist/pause risks, proxy upgradability, and top-holder concentration in real time.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAudit();
          }}
          style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem' }}
        >
          <input
            type="text"
            value={auditAddr}
            onChange={(e) => setAuditAddr(e.target.value)}
            placeholder="Paste 0x token or contract address on Robinhood Chain..."
            style={{
              flex: '1 1 320px',
              padding: '0.65rem 0.9rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.86rem',
              fontFamily: 'monospace',
            }}
          />
          <button
            type="submit"
            disabled={auditLoading}
            style={{
              padding: '0.65rem 1.3rem',
              borderRadius: 8,
              border: 'none',
              background: 'var(--primary)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer',
            }}
          >
            {auditLoading ? 'Scanning On-Chain...' : 'Run Security Audit'}
          </button>
        </form>

        {auditError && <div style={{ color: '#ef4444', fontSize: '0.84rem', marginBottom: '0.75rem' }}>{auditError}</div>}

        {auditResult && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <strong style={{ fontSize: '1.15rem' }}>
                  {auditResult.token ? `${auditResult.token.name} (${auditResult.token.symbol})` : auditResult.contractName || 'Contract Report'}
                </strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: 'monospace' }}>{auditResult.address}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'monospace', color: auditResult.score >= 75 ? '#10b981' : auditResult.score >= 50 ? '#f59e0b' : '#ef4444' }}>
                    {auditResult.score}/100
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{auditResult.level} Risk</div>
                </div>
                <button
                  type="button"
                  onClick={downloadAuditCard}
                  style={{
                    padding: '0.55rem 1rem',
                    borderRadius: 8,
                    border: '1px solid var(--primary)',
                    background: 'rgba(255,79,46,0.12)',
                    color: 'var(--primary)',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  ⬇ Download X / Share Card PNG
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
              {auditResult.checks.map((chk) => (
                <div key={chk.key} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: '0.88rem' }}>{chk.label}</strong>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: chk.status === 'pass' ? '#10b981' : chk.status === 'warn' ? '#f59e0b' : '#ef4444',
                      }}
                    >
                      {chk.status}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.5 }}>{chk.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Tool 3: Gas Fee USD Calculator */}
      <section style={cardStyle}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
            Fee Estimator
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0.4rem' }}>
            Robinhood Chain Gas Fee USD Calculator
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: 0 }}>
            Live fee calculation using current network gas price ({gweiNum} Gwei). Adjust ETH/USD price or custom gas limit below.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <label style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ color: 'var(--muted)' }}>ETH Price (USD)</span>
            <input
              type="number"
              value={ethUsdPrice}
              onChange={(e) => setEthUsdPrice(e.target.value)}
              style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--foreground)', width: 140 }}
            />
          </label>
          <label style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ color: 'var(--muted)' }}>Custom Gas Limit</span>
            <input
              type="number"
              value={customGasUnits}
              onChange={(e) => setCustomGasUnits(e.target.value)}
              style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--foreground)', width: 160 }}
            />
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {[
            ['Native ETH Transfer', 21000],
            ['ERC-20 Token Transfer', 65000],
            ['DEX Token Swap', 180000],
            ['Custom Gas Limit', Number(customGasUnits) || 180000],
          ].map(([label, units]) => {
            const c = calcCost(Number(units));
            return (
              <div key={String(label)} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 6 }}>
                  {Number(units).toLocaleString()} gas units
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'monospace' }}>
                  {c.usd}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--muted)', fontFamily: 'monospace' }}>
                  {c.eth} ETH
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tool 4: Wallet Token Approval Inspector */}
      <section style={cardStyle}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
            Wallet Hygiene
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0.4rem' }}>
            Token Approval &amp; Allowance Inspector
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: 0 }}>
            Check recent ERC-20 <code>approve()</code> and <code>setApprovalForAll()</code> calls made by any Robinhood Chain wallet without connecting your private key.
          </p>
        </div>

        <form onSubmit={runApprovalCheck} style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={approvalAddr}
            onChange={(e) => setApprovalAddr(e.target.value)}
            placeholder="Paste 0x wallet address..."
            style={{
              flex: '1 1 320px',
              padding: '0.65rem 0.9rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.86rem',
              fontFamily: 'monospace',
            }}
          />
          <button
            type="submit"
            disabled={approvalLoading}
            style={{
              padding: '0.65rem 1.25rem',
              borderRadius: 8,
              border: 'none',
              background: 'var(--foreground)',
              color: 'var(--background)',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            {approvalLoading ? 'Scanning...' : 'Scan Approvals'}
          </button>
        </form>

        {approvalError && <div style={{ color: '#ef4444', fontSize: '0.84rem', marginTop: '0.6rem' }}>{approvalError}</div>}

        {approvals && (
          <div style={{ marginTop: '1rem', fontSize: '0.84rem' }}>
            {approvals.length === 0 ? (
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                No recent <code>approve</code> or <code>setApprovalForAll</code> transactions found in the latest activity window.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {approvals.map((tx) => (
                  <div
                    key={tx.hash}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      flexWrap: 'wrap',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: '0.65rem 0.9rem',
                    }}
                  >
                    <div>
                      <strong>{tx.method}</strong> →{' '}
                      <code style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{tx.to || 'Contract'}</code>
                    </div>
                    <Link href={`/tx/${tx.hash}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                      View Tx →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
