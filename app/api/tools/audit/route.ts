import { NextRequest, NextResponse } from 'next/server';
import { isAddress } from '@/lib/seo-types';
import { isContract, getNativeBalance } from '@/lib/robinhood-rpc';
import {
  getAddressTransactions,
  getContractInfo,
  getContractSourceInfo,
  getToken,
  getTokenHolders,
} from '@/lib/blockscout';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const address = (request.nextUrl.searchParams.get('address') || '').trim().toLowerCase();
  const mode = (request.nextUrl.searchParams.get('mode') || 'audit').trim();

  if (!isAddress(address)) {
    return NextResponse.json({ ok: false, error: 'Please provide a valid 0x address.' }, { status: 400 });
  }

  if (mode === 'approvals') {
    try {
      const txs = await getAddressTransactions(address).catch(() => []);
      const approvals = (Array.isArray(txs) ? txs : [])
        .filter((tx) => /approve|permit|setApprovalForAll/i.test(String(tx.method || '')))
        .slice(0, 20)
        .map((tx) => ({
          hash: tx.hash,
          to: tx.to,
          method: tx.method || 'approve',
          timestamp: tx.timestamp,
          status: tx.status,
        }));
      return NextResponse.json({ ok: true, address, totalScanned: txs.length, approvals });
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: err instanceof Error ? err.message : 'Failed to inspect approvals' },
        { status: 500 },
      );
    }
  }

  try {
    const [contractFlag, tokenInfo, contractInfo, sourceInfo, balance] = await Promise.all([
      isContract(address).catch(() => null),
      getToken(address).catch(() => null),
      getContractInfo(address).catch(() => null),
      getContractSourceInfo(address).catch(() => null),
      getNativeBalance(address).catch(() => '0'),
    ]);

    const holders = tokenInfo ? await getTokenHolders(address, tokenInfo).catch(() => []) : [];
    const top1 = holders[0]?.percentage ?? 0;
    const top5 = holders.slice(0, 5).reduce((sum, h) => sum + (h.percentage || 0), 0);
    const top10 = holders.slice(0, 10).reduce((sum, h) => sum + (h.percentage || 0), 0);

    const src = String(sourceInfo?.sourceCode || '');
    const isVerified = Boolean(contractInfo?.verified || src.length > 0);
    const isProxy = Boolean(contractInfo?.proxyType || (contractInfo?.implementations?.length ?? 0) > 0);
    const hasMint = /function\s+mint\b|_mint\s*\(/i.test(src);
    const hasPause = /function\s+pause\b|whenNotPaused/i.test(src);
    const hasBlacklist = /blacklist|blocklist|isBlacklisted|freezeAccount/i.test(src);

    let score = 85;
    const checks: Array<{ key: string; label: string; status: 'pass' | 'warn' | 'fail'; detail: string }> = [];

    if (!contractFlag) {
      checks.push({
        key: 'type',
        label: 'Address Type',
        status: 'warn',
        detail: 'Externally Owned Account (Wallet), not a deployed smart contract.',
      });
      score = 75;
    } else {
      checks.push({
        key: 'verified',
        label: 'Source Code Verification',
        status: isVerified ? 'pass' : 'fail',
        detail: isVerified
          ? `Verified Solidity source (${sourceInfo?.compilerVersion || 'matched bytecode'}).`
          : 'Unverified contract bytecode — hidden functions cannot be audited publicly.',
      });
      if (!isVerified) score -= 28;

      checks.push({
        key: 'proxy',
        label: 'Upgradeable Proxy Check',
        status: isProxy ? 'warn' : 'pass',
        detail: isProxy
          ? 'Proxy pattern detected — admin may upgrade implementation logic.'
          : 'No upgradeable proxy detected.',
      });
      if (isProxy) score -= 10;

      if (isVerified) {
        checks.push({
          key: 'mint',
          label: 'Mint Privilege Scan',
          status: hasMint ? 'warn' : 'pass',
          detail: hasMint
            ? 'Mint function present in source — verify whether supply is capped or owner-restricted.'
            : 'No public mint function detected in verified source.',
        });
        if (hasMint) score -= 8;

        checks.push({
          key: 'blacklist',
          label: 'Blacklist / Freeze Controls',
          status: hasBlacklist ? 'fail' : 'pass',
          detail: hasBlacklist
            ? 'Blacklist or account freeze logic detected in contract code.'
            : 'No blacklist or account freeze modifiers found.',
        });
        if (hasBlacklist) score -= 18;

        checks.push({
          key: 'pause',
          label: 'Transfer Pause Switch',
          status: hasPause ? 'warn' : 'pass',
          detail: hasPause
            ? 'Pausable logic found — transfers may be halted by privileged roles.'
            : 'No global transfer pause switch found.',
        });
        if (hasPause) score -= 6;
      }

      if (tokenInfo) {
        const concStatus = top5 > 65 ? 'fail' : top5 > 40 ? 'warn' : 'pass';
        checks.push({
          key: 'concentration',
          label: 'Top-5 Holder Concentration',
          status: concStatus,
          detail: `Top 1 holds ${top1.toFixed(1)}%, Top 5 hold ${top5.toFixed(1)}%, Top 10 hold ${top10.toFixed(1)}% (${tokenInfo.holders?.toLocaleString() || 0} total holders).`,
        });
        if (concStatus === 'fail') score -= 18;
        else if (concStatus === 'warn') score -= 8;
      }
    }

    score = Math.max(10, Math.min(98, score));
    const level = score >= 75 ? 'Low' : score >= 50 ? 'Medium' : 'High';

    return NextResponse.json({
      ok: true,
      address,
      isContract: Boolean(contractFlag),
      nativeBalance: balance,
      token: tokenInfo
        ? {
            name: tokenInfo.name,
            symbol: tokenInfo.symbol,
            holders: tokenInfo.holders,
            decimals: tokenInfo.decimals,
          }
        : null,
      contractName: contractInfo?.implementations?.[0]?.name || null,
      score,
      level,
      concentration: { top1, top5, top10 },
      checks,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Audit failed' },
      { status: 500 },
    );
  }
}
