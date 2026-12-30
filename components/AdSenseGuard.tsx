'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const ADSENSE_CLIENT = 'ca-pub-8804289189068572';
const BLOCKED_PREFIXES = ['/block/', '/tx/', '/address/'];

/**
 * Loads Google AdSense only on high-value content/overview pages and skips
 * headless automation (navigator.webdriver) or thin hash routes (/block/, /tx/, /address/)
 * to protect the AdSense account against invalid traffic (IVT).
 */
export default function AdSenseGuard() {
  const pathname = usePathname() || '/';

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (BLOCKED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return;

    const nav = window.navigator as Navigator & { webdriver?: boolean };
    const ua = nav.userAgent || '';
    const isGoogleAdsBot = /AdsBot-Google|Mediapartners-Google|Googlebot/i.test(ua);
    if (!isGoogleAdsBot && nav.webdriver) return;

    const scriptId = 'hoodscan-adsense-script';
    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    document.head.appendChild(script);
  }, [pathname]);

  return null;
}
