import net from 'node:net';
import tls from 'node:tls';
import { Pool } from 'pg';
import { databaseUrl, poolConfig } from '@/lib/db-client';

export interface AlertBindingRecord {
  client_token: string;
  email: string;
  telegram_chat_id: string;
  telegram_username: string;
  watched_addresses: Array<{ kind: string; address: string; label: string }>;
  whale_threshold_eth: number;
  gas_alert_gwei: number;
  notify_new_tokens: boolean;
  email_verified: boolean;
  telegram_verified: boolean;
  updated_at: string;
}

let cachedPool: Pool | null = null;
let tableInitialized = false;

function getPool(): Pool | null {
  const url = databaseUrl();
  if (!url) return null;
  if (!cachedPool) {
    cachedPool = new Pool(poolConfig(url, 15_000));
  }
  return cachedPool;
}

async function ensureTable(pool: Pool) {
  if (tableInitialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS hoodscan_alert_bindings (
      id BIGSERIAL PRIMARY KEY,
      client_token VARCHAR(64) NOT NULL UNIQUE,
      email VARCHAR(180) NOT NULL DEFAULT '',
      telegram_chat_id VARCHAR(64) NOT NULL DEFAULT '',
      telegram_username VARCHAR(80) NOT NULL DEFAULT '',
      watched_addresses JSONB NOT NULL DEFAULT '[]'::jsonb,
      whale_threshold_eth NUMERIC(18, 4) NOT NULL DEFAULT 5,
      gas_alert_gwei NUMERIC(12, 4) NOT NULL DEFAULT 0.05,
      notify_new_tokens BOOLEAN NOT NULL DEFAULT false,
      email_verified BOOLEAN NOT NULL DEFAULT false,
      telegram_verified BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  tableInitialized = true;
}

export function getAlertChannelCapabilities() {
  const telegramBotToken = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const telegramBotUsername = String(
    process.env.TELEGRAM_BOT_USERNAME || process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || '',
  )
    .trim()
    .replace(/^@/, '');
  const smtpReady = Boolean(
    String(process.env.SMTP_HOST || '').trim() &&
      String(process.env.SMTP_USER || '').trim() &&
      String(process.env.SMTP_PASS || '').trim(),
  );
  const resendReady = Boolean(String(process.env.RESEND_API_KEY || '').trim());

  return {
    databaseReady: Boolean(databaseUrl()),
    emailReady: smtpReady || resendReady,
    telegramReady: Boolean(telegramBotToken),
    telegramBotUsername,
  };
}

export async function getAlertBinding(clientToken: string): Promise<AlertBindingRecord | null> {
  const pool = getPool();
  if (!pool) return null;
  await ensureTable(pool);
  const res = await pool.query(
    `SELECT client_token, email, telegram_chat_id, telegram_username, watched_addresses,
            whale_threshold_eth::float8 AS whale_threshold_eth,
            gas_alert_gwei::float8 AS gas_alert_gwei,
            notify_new_tokens, email_verified, telegram_verified, updated_at
       FROM hoodscan_alert_bindings
      WHERE client_token = $1
      LIMIT 1`,
    [clientToken],
  );
  return (res.rows[0] as AlertBindingRecord | undefined) || null;
}

export async function upsertAlertBinding(input: {
  clientToken: string;
  email?: string;
  telegramChatId?: string;
  telegramUsername?: string;
  watchedAddresses?: Array<{ kind: string; address: string; label: string }>;
  whaleThresholdEth?: number;
  gasAlertGwei?: number;
  notifyNewTokens?: boolean;
  telegramVerified?: boolean;
}): Promise<AlertBindingRecord> {
  const pool = getPool();
  if (!pool) {
    throw new Error('Database is not configured on this server.');
  }
  await ensureTable(pool);

  const email = String(input.email || '').trim().toLowerCase().slice(0, 180);
  const tgChatId = String(input.telegramChatId || '').trim().slice(0, 64);
  const tgUsername = String(input.telegramUsername || '').trim().replace(/^@/, '').slice(0, 80);
  const watched = Array.isArray(input.watchedAddresses) ? input.watchedAddresses.slice(0, 50) : [];
  const whale = Number.isFinite(input.whaleThresholdEth) ? Math.max(0.01, Number(input.whaleThresholdEth)) : 5;
  const gas = Number.isFinite(input.gasAlertGwei) ? Math.max(0.0001, Number(input.gasAlertGwei)) : 0.05;
  const notifyNew = Boolean(input.notifyNewTokens);

  const res = await pool.query(
    `INSERT INTO hoodscan_alert_bindings
       (client_token, email, telegram_chat_id, telegram_username, watched_addresses, whale_threshold_eth, gas_alert_gwei, notify_new_tokens, telegram_verified, updated_at)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, NOW())
     ON CONFLICT (client_token) DO UPDATE SET
       email = EXCLUDED.email,
       telegram_chat_id = COALESCE(NULLIF(EXCLUDED.telegram_chat_id, ''), hoodscan_alert_bindings.telegram_chat_id),
       telegram_username = COALESCE(NULLIF(EXCLUDED.telegram_username, ''), hoodscan_alert_bindings.telegram_username),
       watched_addresses = EXCLUDED.watched_addresses,
       whale_threshold_eth = EXCLUDED.whale_threshold_eth,
       gas_alert_gwei = EXCLUDED.gas_alert_gwei,
       notify_new_tokens = EXCLUDED.notify_new_tokens,
       telegram_verified = CASE WHEN EXCLUDED.telegram_verified THEN true ELSE hoodscan_alert_bindings.telegram_verified END,
       updated_at = NOW()
     RETURNING client_token, email, telegram_chat_id, telegram_username, watched_addresses,
               whale_threshold_eth::float8 AS whale_threshold_eth,
               gas_alert_gwei::float8 AS gas_alert_gwei,
               notify_new_tokens, email_verified, telegram_verified, updated_at`,
    [
      input.clientToken,
      email,
      tgChatId,
      tgUsername,
      JSON.stringify(watched),
      whale,
      gas,
      notifyNew,
      Boolean(input.telegramVerified),
    ],
  );
  return res.rows[0] as AlertBindingRecord;
}

export async function bindTelegramByToken(clientToken: string, chatId: string, username: string) {
  const pool = getPool();
  if (!pool) return null;
  await ensureTable(pool);
  const res = await pool.query(
    `INSERT INTO hoodscan_alert_bindings (client_token, telegram_chat_id, telegram_username, telegram_verified, updated_at)
     VALUES ($1, $2, $3, true, NOW())
     ON CONFLICT (client_token) DO UPDATE SET
       telegram_chat_id = EXCLUDED.telegram_chat_id,
       telegram_username = EXCLUDED.telegram_username,
       telegram_verified = true,
       updated_at = NOW()
     RETURNING client_token, telegram_chat_id, telegram_username`,
    [clientToken, chatId, username.replace(/^@/, '')],
  );
  return res.rows[0] || null;
}

export async function sendTelegramAlert(chatId: string, text: string): Promise<{ sent: boolean; error?: string }> {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!token) {
    return { sent: false, error: 'TELEGRAM_BOT_TOKEN is not configured on the server yet.' };
  }
  const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });
  const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; description?: string };
  if (!resp.ok || !data.ok) {
    return { sent: false, error: data.description || `Telegram API HTTP ${resp.status}` };
  }
  return { sent: true };
}

async function sendRawSmtpEmail(to: string, subject: string, body: string): Promise<{ sent: boolean; error?: string }> {
  const host = String(process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASS || '').trim();
  const rawFrom = String(process.env.SMTP_FROM || user || 'alerts@hood-chain.com').trim();
  const fromMatch = rawFrom.match(/<([^>]+)>/);
  const fromEmail = (fromMatch ? fromMatch[1] : rawFrom).trim();
  if (!host || !user || !pass) {
    return { sent: false, error: 'SMTP_HOST/SMTP_USER/SMTP_PASS not configured.' };
  }

  return new Promise((resolve) => {
    const secure = port === 465 || String(process.env.SMTP_SECURE || '').trim().toLowerCase() === 'true';
    const sock = secure
      ? tls.connect({ host, port, servername: host, timeout: 10_000 })
      : net.connect({ host, port, timeout: 10_000 });

    let step = 0;
    let buffer = '';
    const send = (line: string) => sock.write(`${line}\r\n`);

    const finish = (res: { sent: boolean; error?: string }) => {
      try {
        sock.destroy();
      } catch {}
      resolve(res);
    };

    sock.on('error', (err) => finish({ sent: false, error: err.message }));
    sock.on('timeout', () => finish({ sent: false, error: 'SMTP connection timed out' }));
    sock.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      if (!buffer.endsWith('\n')) return;
      const lines = buffer.trim().split(/\r?\n/);
      const last = lines[lines.length - 1] || '';
      buffer = '';
      if (!/^\d{3}\s/.test(last)) return;
      const code = Number(last.slice(0, 3));
      if (code >= 400) {
        finish({ sent: false, error: `SMTP ${last}` });
        return;
      }

      if (step === 0) {
        step = 1;
        send(`EHLO hood-chain.com`);
      } else if (step === 1) {
        step = 2;
        send('AUTH LOGIN');
      } else if (step === 2) {
        step = 3;
        send(Buffer.from(user).toString('base64'));
      } else if (step === 3) {
        step = 4;
        send(Buffer.from(pass).toString('base64'));
      } else if (step === 4) {
        step = 5;
        send(`MAIL FROM:<${fromEmail}>`);
      } else if (step === 5) {
        step = 6;
        send(`RCPT TO:<${to}>`);
      } else if (step === 6) {
        step = 7;
        send('DATA');
      } else if (step === 7) {
        step = 8;
        const msg = [
          `From: HoodScan Alerts <${fromEmail}>`,
          `To: <${to}>`,
          `Subject: ${subject}`,
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset=utf-8',
          '',
          body,
          '.',
        ].join('\r\n');
        send(msg);
      } else if (step === 8) {
        send('QUIT');
        finish({ sent: true });
      }
    });
  });
}

export async function sendAlertEmail(to: string, subject: string, text: string): Promise<{ sent: boolean; error?: string }> {
  const resendKey = String(process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    const from = String(process.env.SMTP_FROM || 'HoodScan Alerts <alerts@hood-chain.com>').trim();
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      return { sent: false, error: `Resend HTTP ${resp.status}: ${errText.slice(0, 120)}` };
    }
    return { sent: true };
  }
  return sendRawSmtpEmail(to, subject, text);
}
