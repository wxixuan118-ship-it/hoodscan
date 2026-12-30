import { NextRequest, NextResponse } from 'next/server';
import { getAlertBinding, sendAlertEmail, sendTelegramAlert } from '@/lib/alerts-store';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { clientToken?: string; channel?: 'email' | 'telegram' };
    const token = String(body.clientToken || '').trim();
    const channel = body.channel === 'telegram' ? 'telegram' : 'email';
    if (!token) {
      return NextResponse.json({ ok: false, error: 'Missing clientToken.' }, { status: 400 });
    }

    const binding = await getAlertBinding(token);
    if (!binding) {
      return NextResponse.json(
        { ok: false, error: 'Please save your Email or Telegram binding first.' },
        { status: 404 },
      );
    }

    if (channel === 'telegram') {
      if (!binding.telegram_chat_id) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Telegram Chat ID is required to push a test message. Use @userinfobot or the Telegram Bot deep link.',
          },
          { status: 400 },
        );
      }
      const res = await sendTelegramAlert(
        binding.telegram_chat_id,
        `<b>✅ HoodScan Alert Connected!</b>\n\nYou will receive Robinhood Chain (Chain ID 4663) whale transfer alerts (&ge; ${binding.whale_threshold_eth} ETH) and gas alerts (&le; ${binding.gas_alert_gwei} Gwei).\n\nManage: https://www.hood-chain.com/watchlist`,
      );
      return NextResponse.json({ ok: res.sent, channel: 'telegram', error: res.error });
    }

    if (!binding.email) {
      return NextResponse.json({ ok: false, error: 'No email address saved yet.' }, { status: 400 });
    }
    const res = await sendAlertEmail(
      binding.email,
      'HoodScan Alerts Connected — Robinhood Chain Watchlist',
      `Your HoodScan alert subscription is active!\n\nWhale threshold: >= ${binding.whale_threshold_eth} ETH\nGas threshold: <= ${binding.gas_alert_gwei} Gwei\nWatched items: ${binding.watched_addresses.length}\n\nManage anytime at https://www.hood-chain.com/watchlist`,
    );
    return NextResponse.json({ ok: res.sent, channel: 'email', error: res.error });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Test notification failed' },
      { status: 500 },
    );
  }
}
