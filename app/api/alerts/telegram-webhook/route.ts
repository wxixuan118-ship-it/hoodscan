import { NextRequest, NextResponse } from 'next/server';
import { bindTelegramByToken, sendTelegramAlert } from '@/lib/alerts-store';

export const dynamic = 'force-dynamic';

/**
 * Telegram Bot Webhook endpoint:
 * Set webhook to https://www.hood-chain.com/api/alerts/telegram-webhook
 * When a user taps https://t.me/<BOT>?start=<client_token>, this automatically binds their chat_id!
 */
export async function POST(request: NextRequest) {
  try {
    const update = (await request.json()) as {
      message?: {
        chat?: { id?: number | string; username?: string };
        text?: string;
      };
    };
    const msg = update?.message;
    const chatId = msg?.chat?.id ? String(msg.chat.id) : '';
    const username = String(msg?.chat?.username || '');
    const text = String(msg?.text || '').trim();

    if (chatId && text.startsWith('/start')) {
      const token = text.replace(/^\/start\s*/i, '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      if (token.length >= 8) {
        await bindTelegramByToken(token, chatId, username);
        await sendTelegramAlert(
          chatId,
          `<b>✅ Telegram Bound to HoodScan!</b>\n\nYour Chat ID (<code>${chatId}</code>) is now synced with your Robinhood Chain Watchlist.\n\nReturn to https://www.hood-chain.com/watchlist to customize your Whale & Gas thresholds.`,
        );
      } else {
        await sendTelegramAlert(
          chatId,
          `<b>👋 Welcome to HoodScan Alerts!</b>\n\nYour Telegram Chat ID is: <code>${chatId}</code>\n\nPaste this Chat ID on https://www.hood-chain.com/watchlist to receive Robinhood Chain Whale & Gas alerts.`,
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
