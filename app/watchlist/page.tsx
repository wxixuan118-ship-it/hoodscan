'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  getWatchlist,
  removeWatchlistItem,
  subscribeWatchlist,
  toggleWatchlistItem,
  WatchlistItem,
  WatchlistKind,
} from '@/lib/watchlist';

const CLIENT_TOKEN_KEY = 'hoodscan_alert_client_token_v1';

function getOrCreateClientToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(CLIENT_TOKEN_KEY);
    if (existing && existing.length >= 12) return existing;
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    const token =
      'hs_' +
      Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    window.localStorage.setItem(CLIENT_TOKEN_KEY, token);
    return token;
  } catch {
    return 'hs_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [kind, setKind] = useState<WatchlistKind>('address');
  const [address, setAddress] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');

  // Cloud-synced Email & Telegram binding states
  const [clientToken, setClientToken] = useState('');
  const [email, setEmail] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [telegramVerified, setTelegramVerified] = useState(false);
  const [whaleThresholdEth, setWhaleThresholdEth] = useState('5');
  const [gasAlertGwei, setGasAlertGwei] = useState('0.05');
  const [notifyNewTokens, setNotifyNewTokens] = useState(false);

  const [capabilities, setCapabilities] = useState<{
    databaseReady: boolean;
    emailReady: boolean;
    telegramReady: boolean;
    telegramBotUsername: string;
  }>({ databaseReady: true, emailReady: false, telegramReady: false, telegramBotUsername: '' });

  const [savingBinding, setSavingBinding] = useState(false);
  const [bindingMsg, setBindingMsg] = useState('');
  const [bindingErr, setBindingErr] = useState('');
  const [testingChannel, setTestingChannel] = useState<'email' | 'telegram' | null>(null);

  useEffect(() => {
    setItems(getWatchlist());
    const tok = getOrCreateClientToken();
    setClientToken(tok);

    if (tok) {
      fetch(`/api/alerts/binding?token=${encodeURIComponent(tok)}`)
        .then((r) => r.json())
        .then((j) => {
          if (j.capabilities) setCapabilities(j.capabilities);
          if (j.binding) {
            setEmail(j.binding.email || '');
            setTelegramChatId(j.binding.telegram_chat_id || '');
            setTelegramUsername(j.binding.telegram_username || '');
            setTelegramVerified(Boolean(j.binding.telegram_verified));
            setWhaleThresholdEth(String(j.binding.whale_threshold_eth ?? 5));
            setGasAlertGwei(String(j.binding.gas_alert_gwei ?? 0.05));
            setNotifyNewTokens(Boolean(j.binding.notify_new_tokens));
          }
        })
        .catch(() => {});
    }

    return subscribeWatchlist(() => setItems(getWatchlist()));
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = address.trim().toLowerCase();
    if (!/^0x[a-f0-9]{40}$/.test(clean)) {
      setError('Please enter a valid 42-character 0x Robinhood Chain address.');
      return;
    }
    toggleWatchlistItem({
      kind,
      address: clean,
      label: label.trim() || `${clean.slice(0, 8)}…${clean.slice(-4)}`,
    });
    setAddress('');
    setLabel('');
  };

  const handleSaveBinding = async (e: React.FormEvent) => {
    e.preventDefault();
    setBindingMsg('');
    setBindingErr('');
    if (!email.trim() && !telegramChatId.trim() && !telegramUsername.trim()) {
      setBindingErr('Please enter an Email address or Telegram Chat ID / @username.');
      return;
    }
    setSavingBinding(true);
    try {
      const resp = await fetch('/api/alerts/binding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientToken,
          email: email.trim(),
          telegramChatId: telegramChatId.trim(),
          telegramUsername: telegramUsername.trim(),
          watchedAddresses: items.map((i) => ({
            kind: i.kind,
            address: i.address,
            label: i.label,
          })),
          whaleThresholdEth: Number.parseFloat(whaleThresholdEth) || 5,
          gasAlertGwei: Number.parseFloat(gasAlertGwei) || 0.05,
          notifyNewTokens,
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        throw new Error(json.error || 'Failed to save binding');
      }
      if (json.capabilities) setCapabilities(json.capabilities);
      setBindingMsg('✓ Email & Telegram alert binding synced to cloud database!');
    } catch (err) {
      setBindingErr(err instanceof Error ? err.message : 'Failed to save binding.');
    } finally {
      setSavingBinding(false);
    }
  };

  const handleSendTest = async (channel: 'email' | 'telegram') => {
    setBindingMsg('');
    setBindingErr('');
    setTestingChannel(channel);
    try {
      const resp = await fetch('/api/alerts/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientToken, channel }),
      });
      const json = await resp.json();
      if (!json.ok) {
        setBindingErr(json.error || `Failed to send test ${channel} alert.`);
      } else {
        setBindingMsg(
          channel === 'telegram'
            ? '✓ Test Telegram message delivered! Check your Telegram chat.'
            : '✓ Test Email delivered! Check your inbox (or spam folder).',
        );
      }
    } catch {
      setBindingErr(`Network error while sending test ${channel} alert.`);
    } finally {
      setTestingChannel(null);
    }
  };

  const tgDeepLink =
    capabilities.telegramBotUsername && clientToken
      ? `https://t.me/${capabilities.telegramBotUsername}?start=${encodeURIComponent(clientToken)}`
      : '';

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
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
          Portfolio Tracker &amp; Real-Time Alerts
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 0.5rem' }}>
          Robinhood Chain Watchlist
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.96rem', margin: 0, lineHeight: 1.65 }}>
          Bookmark any Robinhood Chain wallet, whale address, or ERC-20 token, and bind your{' '}
          <strong>Email</strong> or <strong>Telegram</strong> to receive instant Whale Transfer, Gas
          Fee, and New Token alerts.
        </p>
      </div>

      {/* Add Watchlist Form */}
      <form
        onSubmit={handleAdd}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '1.5rem',
          marginBottom: '1.75rem',
          display: 'grid',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as WatchlistKind)}
            style={{
              padding: '0.6rem 0.85rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.85rem',
            }}
          >
            <option value="address">Wallet / Contract Address</option>
            <option value="token">ERC-20 Token</option>
          </select>

          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="0x... (42-character Robinhood Chain address)"
            style={{
              flex: '1 1 280px',
              padding: '0.6rem 0.85rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.85rem',
              fontFamily: 'monospace',
            }}
          />

          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Nickname (optional, e.g. Whale #1)"
            style={{
              flex: '0 1 200px',
              padding: '0.6rem 0.85rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.85rem',
            }}
          />

          <button
            type="submit"
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 8,
              border: 'none',
              background: 'var(--primary)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            + Add
          </button>
        </div>
        {error && <div style={{ color: '#ef4444', fontSize: '0.82rem' }}>{error}</div>}
      </form>

      {/* Saved Items */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '1.5rem',
          marginBottom: '1.75rem',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem' }}>
          Saved Addresses &amp; Tokens ({items.length})
        </h2>

        {items.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
            Your watchlist is empty. Paste any 0x address above or click{' '}
            <strong>☆ Add to Watchlist</strong> on any token or wallet page.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {items.map((item) => (
              <div
                key={`${item.kind}-${item.address}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  padding: '0.85rem 1rem',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.15rem 0.45rem',
                        borderRadius: 4,
                        background: 'rgba(255,79,46,0.12)',
                        color: 'var(--primary)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {item.kind}
                    </span>
                    <strong style={{ fontSize: '0.95rem' }}>{item.label}</strong>
                  </div>
                  <code style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{item.address}</code>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Link
                    href={item.kind === 'token' ? `/token/${item.address}` : `/address/${item.address}`}
                    style={{
                      padding: '0.4rem 0.8rem',
                      borderRadius: 7,
                      background: 'var(--primary)',
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    Inspect →
                  </Link>
                  <Link
                    href={`/tools?audit=${item.address}#token-audit`}
                    style={{
                      padding: '0.4rem 0.8rem',
                      borderRadius: 7,
                      border: '1px solid var(--border)',
                      color: 'var(--foreground)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    AI Audit
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeWatchlistItem(item.kind, item.address)}
                    style={{
                      padding: '0.4rem 0.7rem',
                      borderRadius: 7,
                      border: '1px solid var(--border)',
                      background: 'transparent',
                      color: 'var(--muted)',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cloud Email & Telegram Binding Panel */}
      <section
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '1.75rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
              Email &amp; Telegram Alert Binding
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.25rem 0 0.35rem' }}>
              Bind Email &amp; Telegram for Instant On-Chain Alerts
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.86rem', margin: 0 }}>
              Sync your watched addresses to our cloud alert engine and get notified via Email or
              Telegram whenever whales move funds or Robinhood Chain gas drops.
            </p>
          </div>
          {tgDeepLink && (
            <a
              href={tgDeepLink}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '0.6rem 1rem',
                borderRadius: 8,
                background: '#229ED9',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.82rem',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              ✈️ 1-Click Bind Telegram Bot ↗
            </a>
          )}
        </div>

        <form onSubmit={handleSaveBinding} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {/* Email Channel */}
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong style={{ fontSize: '0.9rem' }}>📧 Email Alerts</strong>
                <span style={{ fontSize: '0.72rem', color: capabilities.emailReady ? '#10b981' : 'var(--muted)' }}>
                  {capabilities.emailReady ? '● SMTP Active' : '● Saved to DB'}
                </span>
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.55rem 0.75rem',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--foreground)',
                  fontSize: '0.85rem',
                }}
              />
            </div>

            {/* Telegram Channel */}
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong style={{ fontSize: '0.9rem' }}>✈️ Telegram Alerts</strong>
                <span style={{ fontSize: '0.72rem', color: telegramVerified ? '#10b981' : 'var(--muted)' }}>
                  {telegramVerified ? '✓ Bot Bound' : capabilities.telegramReady ? '● Bot Ready' : '● Saved to DB'}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder="Chat ID (e.g. 123456789)"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '0.55rem 0.75rem',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                    color: 'var(--foreground)',
                    fontSize: '0.83rem',
                    fontFamily: 'monospace',
                  }}
                />
                <input
                  type="text"
                  value={telegramUsername}
                  onChange={(e) => setTelegramUsername(e.target.value)}
                  placeholder="@username (optional)"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '0.55rem 0.75rem',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                    color: 'var(--foreground)',
                    fontSize: '0.83rem',
                  }}
                />
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 6 }}>
                Tip: Message <code>@userinfobot</code> on Telegram to get your numeric Chat ID.
              </div>
            </div>
          </div>

          {/* Alert Thresholds */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
            <label style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'var(--muted)' }}>Whale Transfer Alert (≥ ETH)</span>
              <input
                type="number"
                step="0.1"
                min="0.01"
                value={whaleThresholdEth}
                onChange={(e) => setWhaleThresholdEth(e.target.value)}
                style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-2)',
                  color: 'var(--foreground)',
                  fontSize: '0.85rem',
                }}
              />
            </label>

            <label style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'var(--muted)' }}>Low Gas Fee Alert (≤ Gwei)</span>
              <input
                type="number"
                step="0.005"
                min="0.0001"
                value={gasAlertGwei}
                onChange={(e) => setGasAlertGwei(e.target.value)}
                style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-2)',
                  color: 'var(--foreground)',
                  fontSize: '0.85rem',
                }}
              />
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.84rem',
                marginTop: '1.2rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={notifyNewTokens}
                onChange={(e) => setNotifyNewTokens(e.target.checked)}
              />
              <span>Notify me on new trending tokens</span>
            </label>
          </div>

          {bindingErr && <div style={{ color: '#ef4444', fontSize: '0.84rem' }}>{bindingErr}</div>}
          {bindingMsg && <div style={{ color: '#10b981', fontSize: '0.84rem', fontWeight: 600 }}>{bindingMsg}</div>}

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', paddingTop: '0.25rem' }}>
            <button
              type="submit"
              disabled={savingBinding}
              style={{
                padding: '0.65rem 1.3rem',
                borderRadius: 8,
                border: 'none',
                background: 'var(--primary)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              {savingBinding ? 'Saving to Cloud...' : 'Save & Sync Alert Binding'}
            </button>

            <button
              type="button"
              disabled={testingChannel !== null || !email.trim()}
              onClick={() => void handleSendTest('email')}
              style={{
                padding: '0.65rem 1rem',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--surface-2)',
                color: 'var(--foreground)',
                fontWeight: 600,
                fontSize: '0.83rem',
                cursor: 'pointer',
              }}
            >
              {testingChannel === 'email' ? 'Sending...' : 'Send Test Email'}
            </button>

            <button
              type="button"
              disabled={testingChannel !== null || !telegramChatId.trim()}
              onClick={() => void handleSendTest('telegram')}
              style={{
                padding: '0.65rem 1rem',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--surface-2)',
                color: 'var(--foreground)',
                fontWeight: 600,
                fontSize: '0.83rem',
                cursor: 'pointer',
              }}
            >
              {testingChannel === 'telegram' ? 'Sending...' : 'Send Test Telegram'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
