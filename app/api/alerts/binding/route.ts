import { NextRequest, NextResponse } from 'next/server';
import {
  getAlertBinding,
  getAlertChannelCapabilities,
  upsertAlertBinding,
} from '@/lib/alerts-store';

export const dynamic = 'force-dynamic';

function cleanToken(val: unknown): string {
  return String(val ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);
}

export async function GET(request: NextRequest) {
  const token = cleanToken(request.nextUrl.searchParams.get('token'));
  const capabilities = getAlertChannelCapabilities();
  if (!token) {
    return NextResponse.json({ ok: true, binding: null, capabilities });
  }
  try {
    const binding = await getAlertBinding(token);
    return NextResponse.json({ ok: true, binding, capabilities });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load binding', capabilities },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const token = cleanToken(body.clientToken ?? body.client_token);
    if (!token || token.length < 8) {
      return NextResponse.json({ ok: false, error: 'Missing valid clientToken.' }, { status: 400 });
    }

    const email = String(body.email ?? '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const telegramChatId = String(body.telegramChatId ?? body.telegram_chat_id ?? '').trim();
    const telegramUsername = String(body.telegramUsername ?? body.telegram_username ?? '').trim();
    if (!email && !telegramChatId && !telegramUsername) {
      return NextResponse.json(
        { ok: false, error: 'Please enter an Email address or Telegram Chat ID / @username.' },
        { status: 400 },
      );
    }

    const binding = await upsertAlertBinding({
      clientToken: token,
      email,
      telegramChatId,
      telegramUsername,
      watchedAddresses: Array.isArray(body.watchedAddresses)
        ? (body.watchedAddresses as Array<{ kind: string; address: string; label: string }>)
        : [],
      whaleThresholdEth: Number(body.whaleThresholdEth ?? 5),
      gasAlertGwei: Number(body.gasAlertGwei ?? 0.05),
      notifyNewTokens: Boolean(body.notifyNewTokens),
    });

    return NextResponse.json({
      ok: true,
      binding,
      capabilities: getAlertChannelCapabilities(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to save alert binding' },
      { status: 500 },
    );
  }
}
