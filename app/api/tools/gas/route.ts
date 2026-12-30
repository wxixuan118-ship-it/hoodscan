import { NextResponse } from 'next/server';
import { getNetworkSnapshot } from '@/lib/robinhood-rpc';

export const dynamic = 'force-dynamic';

export async function GET() {
  const started = Date.now();
  try {
    const snap = await getNetworkSnapshot();
    const latencyMs = Date.now() - started;
    const rawGas = String(snap?.gasPrice ?? '0.01');
    const numericGwei = rawGas.replace(/[^\d.]/g, '') || '0.01';
    return NextResponse.json({
      ok: true,
      chainId: 4663,
      rpcUrl: 'https://rpc.mainnet.chain.robinhood.com',
      latestBlock: snap?.blockHeight ?? null,
      gasPriceGwei: numericGwei,
      latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        chainId: 4663,
        rpcUrl: 'https://rpc.mainnet.chain.robinhood.com',
        error: err instanceof Error ? err.message : 'RPC unavailable',
        latencyMs: Date.now() - started,
      },
      { status: 503 },
    );
  }
}
