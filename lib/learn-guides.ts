export interface LearnGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LearnGuideFaq {
  question: string;
  answer: string;
}

export interface LearnGuide {
  slug: string;
  title: string;
  description: string;
  category: 'Fundamentals' | 'Security' | 'Analytics' | 'Developers';
  readingTime: string;
  publishedAt: string;
  updatedAt: string;
  keywords: string[];
  relatedLinks: Array<{ label: string; href: string }>;
  sections: LearnGuideSection[];
  faqs: LearnGuideFaq[];
}

export const LEARN_GUIDES: LearnGuide[] = [
  {
    slug: 'what-is-robinhood-chain',
    title: 'What Is Robinhood Chain? Architecture, Chain ID & Ecosystem Guide',
    description:
      'A complete beginner-to-advanced guide to Robinhood Chain (Chain ID 4663): how it works, EVM compatibility, tokens, gas mechanics, and how to inspect on-chain data on HoodScan.',
    category: 'Fundamentals',
    readingTime: '6 min read',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-30',
    keywords: ['Robinhood Chain', 'Chain ID 4663', 'EVM Layer 2', 'HoodScan guide'],
    relatedLinks: [
      { label: 'Explore Live Network Stats', href: '/analytics/network-stats' },
      { label: 'Browse Robinhood Chain Tokens', href: '/tokens' },
    ],
    sections: [
      {
        heading: 'Overview of Robinhood Chain (Chain ID 4663)',
        paragraphs: [
          'Robinhood Chain is an Ethereum Virtual Machine (EVM) compatible blockchain network designed for low-latency settlement, tokenized assets, and mainstream Web3 applications. Because it preserves EVM execution semantics, developers can deploy standard Solidity smart contracts, ERC-20 tokens, and decentralized exchange (DEX) protocols with minimal modification.',
          'Users interact with Robinhood Chain using familiar Ethereum-compatible wallets, while independent explorers such as HoodScan index every confirmed block, token transfer, and smart contract call so anyone can verify on-chain state transparently.',
        ],
      },
      {
        heading: 'Core Network Characteristics',
        paragraphs: [
          'When evaluating an EVM network, three operational properties matter most for everyday users and builders: block cadence, gas fee predictability, and smart contract transparency.',
        ],
        bullets: [
          'EVM Compatibility: Standard Solidity toolchains (Foundry, Hardhat, Remix) and ABI decoding work out of the box.',
          'Deterministic Block Confirmations: Fast block production keeps wallet transfers and DEX swaps responsive even during busy market hours.',
          'Public Verifiability: Every balance change, token mint, and contract interaction leaves an immutable receipt verifiable on HoodScan.',
        ],
      },
      {
        heading: 'How to Navigate Robinhood Chain on HoodScan',
        paragraphs: [
          'Start from the HoodScan search bar at the top of any page. You can paste a 42-character wallet or token contract address (starting with 0x), a 66-character transaction hash, a block number, or a token symbol.',
          'For macro trends, visit the Analytics section to inspect live gas prices, DEX swap volume, top token holders, and newly deployed contracts.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the Chain ID for Robinhood Chain?',
        answer: 'Robinhood Chain Mainnet uses Chain ID 4663.',
      },
      {
        question: 'Is HoodScan operated by Robinhood Markets, Inc.?',
        answer:
          'No. HoodScan is an independent, read-only blockchain explorer and analytics platform that indexes public Robinhood Chain RPC and Blockscout data.',
      },
    ],
  },
  {
    slug: 'how-to-read-blockchain-transactions-on-hoodscan',
    title: 'How to Read Transactions, Blocks & Receipts on HoodScan',
    description:
      'Learn how to interpret transaction hashes, confirmation status, gas used, internal transfers, and smart contract event logs on Robinhood Chain.',
    category: 'Fundamentals',
    readingTime: '5 min read',
    publishedAt: '2026-12-21',
    updatedAt: '2026-12-30',
    keywords: ['blockchain transaction', 'tx hash', 'gas used', 'block explorer tutorial'],
    relatedLinks: [
      { label: 'View Latest Transactions', href: '/txs' },
      { label: 'Browse Confirmed Blocks', href: '/blocks' },
    ],
    sections: [
      {
        heading: 'Anatomy of a Transaction Receipt',
        paragraphs: [
          'Every action on Robinhood Chain—whether sending a token, approving a spender, or swapping on a decentralized exchange—produces a unique transaction hash (Tx Hash). Opening that hash in a block explorer reveals the exact execution outcome recorded by network validators.',
        ],
        bullets: [
          'Status (Success / Reverted): Confirms whether the EVM executed the call without hitting a require() failure or running out of gas.',
          'From & To Addresses: Identifies the initiating externally owned account (EOA) and either the recipient wallet or target smart contract.',
          'Value & Token Transfers: Native currency transfers appear in the Value field, while ERC-20 movements are decoded from Transfer event logs.',
          'Transaction Fee: Calculated as Gas Used multiplied by the Effective Gas Price.',
        ],
      },
      {
        heading: 'Why Transactions Occasionally Fail or Revert',
        paragraphs: [
          'A reverted transaction still consumes gas up to the point of failure because validators expended computation verifying it. Common causes include insufficient token allowance, tight slippage limits on a volatile DEX pool, or interacting with a paused smart contract.',
          'Before retrying a failed swap, check the decoded method call and verify your wallet holds enough native balance to cover gas.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can a confirmed transaction on Robinhood Chain be reversed?',
        answer:
          'No. Once a transaction is included in a finalized block on the blockchain, neither HoodScan nor any explorer can cancel or reverse it.',
      },
      {
        question: 'Why does a token transfer show 0 native value?',
        answer:
          'ERC-20 token transfers invoke the transfer() function on the token smart contract rather than sending native gas currency, so the native Value field is 0 while the Token Transfers section displays the actual amount moved.',
      },
    ],
  },
  {
    slug: 'robinhood-chain-gas-fees-explained',
    title: 'Robinhood Chain Gas Fees Explained: How to Estimate & Save on Transfers',
    description:
      'Understand gas units, Gwei pricing, EIP-1559 base and priority fees, and practical ways to reduce transaction costs on Robinhood Chain.',
    category: 'Analytics',
    readingTime: '5 min read',
    publishedAt: '2026-12-22',
    updatedAt: '2026-12-30',
    keywords: ['Robinhood Chain gas fees', 'gas tracker', 'EIP-1559', 'Gwei explained'],
    relatedLinks: [
      { label: 'Live Gas Tracker', href: '/analytics/gas-tracker' },
      { label: 'Network Stats Dashboard', href: '/analytics/network-stats' },
    ],
    sections: [
      {
        heading: 'Gas Units vs. Gas Price',
        paragraphs: [
          'Gas measures computational effort in the Ethereum Virtual Machine. A simple native transfer always requires 21,000 gas units, whereas an ERC-20 transfer typically uses 45,000–65,000 gas units, and a multi-hop DEX swap can consume 150,000–350,000 gas units.',
          'Your total fee equals Gas Units Used × Effective Gas Price. Monitoring the live Gas Tracker helps you avoid overpaying during temporary bursts of on-chain demand.',
        ],
      },
      {
        heading: 'Practical Ways to Lower On-Chain Fees',
        paragraphs: [
          'Both everyday traders and smart contract developers can meaningfully trim transaction costs by following a few standard habits:',
        ],
        bullets: [
          'Batch non-urgent operations during off-peak hours when base fees settle near their floor.',
          'Avoid repeated infinite approvals on untrusted routers; use exact allowances or Permit2-compatible contracts where supported.',
          'Simulate complex contract interactions before broadcasting so you do not pay gas for predictable reverts.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Where can I check real-time gas prices on Robinhood Chain?',
        answer:
          'You can view live gas metrics and recent block utilization anytime on the HoodScan Gas Tracker page (/analytics/gas-tracker).',
      },
    ],
  },
  {
    slug: 'how-to-evaluate-erc20-tokens-and-avoid-scams',
    title: 'How to Evaluate ERC-20 Tokens & Spot On-Chain Risks Before Trading',
    description:
      'A practical security checklist for researching Robinhood Chain tokens: contract verification, holder concentration, liquidity depth, and honeypot red flags.',
    category: 'Security',
    readingTime: '7 min read',
    publishedAt: '2026-12-23',
    updatedAt: '2026-12-30',
    keywords: ['ERC-20 security', 'token risk analysis', 'holder concentration', 'smart contract audit'],
    relatedLinks: [
      { label: 'Trending Tokens', href: '/tokens/trending' },
      { label: 'Verified Contracts', href: '/contracts' },
    ],
    sections: [
      {
        heading: 'Step 1: Verify the Contract Address & Source Code',
        paragraphs: [
          'Anyone can deploy an ERC-20 contract with an identical name and ticker symbol. Never rely on a token name alone—always confirm the exact 0x contract address from official documentation and check whether its Solidity source code is verified on the explorer.',
          'Unverified contracts hide critical functions such as arbitrary minting, blacklist switches, or hidden transfer taxes.',
        ],
      },
      {
        heading: 'Step 2: Inspect Holder Concentration & Transfer Patterns',
        paragraphs: [
          'Healthy token ecosystems distribute supply across exchanges, liquidity pools, vesting contracts, and real community wallets. If the top 3–5 non-exchange wallets control over 50% of circulating supply, price action carries severe dump risk.',
        ],
        bullets: [
          'Check Top Holders on HoodScan to distinguish smart contract vaults from unlabelled EOAs.',
          'Review recent transfer history: organic tokens show diverse buy/sell sizes rather than repetitive bot loops.',
          'Confirm sell transactions actually succeed on DEX pools to rule out honeypot transfer restrictions.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does a verified contract guarantee a token is safe?',
        answer:
          'No. Verification only proves the published Solidity code matches the deployed bytecode—you should still review owner privileges, mint functions, and liquidity lock status.',
      },
    ],
  },
  {
    slug: 'wallet-tracking-and-portfolio-monitoring-guide',
    title: 'How to Track Any Wallet Address & Token Balances on Robinhood Chain',
    description:
      'Step-by-step instructions for inspecting public wallet balances, ERC-20 portfolios, historical transfers, and whale activity safely without connecting a wallet.',
    category: 'Analytics',
    readingTime: '5 min read',
    publishedAt: '2026-12-24',
    updatedAt: '2026-12-30',
    keywords: ['wallet tracker', 'whale tracking', 'ERC-20 portfolio', 'Robinhood Chain wallets'],
    relatedLinks: [
      { label: 'Open Wallet Tracker', href: '/wallet' },
      { label: 'View Top Accounts', href: '/analytics/top-accounts' },
    ],
    sections: [
      {
        heading: 'Read-Only Wallet Inspection (Zero Signature Risk)',
        paragraphs: [
          'Because blockchain ledgers are public, you never need to sign a message or connect your private wallet just to check balances or monitor an address. Pasting a public 0x address into HoodScan gives you instant visibility into native balances, ERC-20 holdings, and recent transaction history with zero security exposure.',
        ],
      },
      {
        heading: 'Tracking Smart Money & Top Accounts',
        paragraphs: [
          'Analysts frequently monitor high-balance accounts and active protocol treasuries to spot liquidity migrations early. On the Top Accounts page, you can inspect the largest native holders and filter between contract vaults and individual wallets.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can someone steal my funds if they know my public 0x address?',
        answer:
          'No. A public wallet address is like a bank account number used for viewing balances and receiving transfers. Only your private key or recovery phrase can authorize outgoing transactions.',
      },
    ],
  },
  {
    slug: 'smart-contract-verification-for-developers',
    title: 'Smart Contract Verification on Robinhood Chain: Why It Matters for Builders',
    description:
      'Learn how source code verification works on EVM explorers, compiler matching best practices, and how verified contracts increase user trust and protocol adoption.',
    category: 'Developers',
    readingTime: '6 min read',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-30',
    keywords: ['smart contract verification', 'Solidity', 'EVM bytecode', 'Robinhood Chain developers'],
    relatedLinks: [
      { label: 'Browse Verified Contracts', href: '/contracts' },
      { label: 'Token Analytics', href: '/analytics/token' },
    ],
    sections: [
      {
        heading: 'What Happens During Source Verification',
        paragraphs: [
          'When you deploy a Solidity contract, only compiled bytecode is stored on-chain. Verification compiles your uploaded source files using the exact compiler version, optimizer runs, and EVM target you specify, then confirms the resulting bytecode matches what lives on Robinhood Chain.',
        ],
      },
      {
        heading: 'Best Practices for Clean Verification',
        paragraphs: [
          'Automated verification with Foundry or Hardhat avoids common flattening mistakes:',
        ],
        bullets: [
          'Pin exact compiler versions (e.g., 0.8.24) instead of floating pragmas in production builds.',
          'Use Standard JSON Input verification so multi-file imports and NatSpec comments remain intact.',
          'Document proxy patterns (ERC-1967 / UUPS) clearly so users can inspect both the proxy and implementation contracts.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why do security analysts distrust unverified contracts?',
        answer:
          'Without verified source code, users cannot audit whether a contract contains hidden fee hikes, pausable transfers, or admin backdoors.',
      },
    ],
  },
  {
    slug: 'understanding-dex-liquidity-and-volume-metrics',
    title: 'Understanding DEX Activity, Liquidity Depth & Trading Volume on Robinhood Chain',
    description:
      'Decode automated market maker (AMM) pools, slippage, volume-to-liquidity ratios, and how to separate organic trading from wash volume.',
    category: 'Analytics',
    readingTime: '6 min read',
    publishedAt: '2026-12-26',
    updatedAt: '2026-12-30',
    keywords: ['DEX activity', 'AMM liquidity', 'trading volume', 'slippage crypto'],
    relatedLinks: [
      { label: 'DEX Activity Dashboard', href: '/analytics/dex-activity' },
      { label: 'Most Traded Tokens', href: '/tokens/most-traded' },
    ],
    sections: [
      {
        heading: 'Why Liquidity Depth Matters More Than Headline Volume',
        paragraphs: [
          'A token displaying high 24-hour trading volume can still suffer severe price slippage if its underlying liquidity pool is thin. Comparing trading volume against pool depth and unique trader count provides a far more reliable picture of genuine market demand.',
        ],
      },
      {
        heading: 'Spotting Organic Growth vs. Artificial Churn',
        paragraphs: [
          'Healthy DEX markets exhibit rising unique active wallets, balanced buy/sell ratios, and steady holder retention over multiple days. Sudden volume spikes driven by just two or three addresses rotating the same balance back and forth often indicate wash trading.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What causes high slippage on a DEX swap?',
        answer:
          'Slippage increases when your order size represents a large percentage of the available liquidity pool or when competing transactions move the pool price before your block confirms.',
      },
    ],
  },
  {
    slug: 'web3-wallet-security-essentials',
    title: 'Web3 Wallet Security Essentials: Approvals, Phishing & Hardware Best Practices',
    description:
      'Protect your on-chain assets on Robinhood Chain and other EVM networks by auditing token allowances, avoiding signature phishing, and separating hot and cold wallets.',
    category: 'Security',
    readingTime: '6 min read',
    publishedAt: '2026-12-27',
    updatedAt: '2026-12-30',
    keywords: ['Web3 wallet security', 'revoke token approvals', 'crypto phishing prevention', 'EVM safety'],
    relatedLinks: [
      { label: 'Inspect Wallet Activity', href: '/wallet' },
      { label: 'Explore Verified Contracts', href: '/contracts' },
    ],
    sections: [
      {
        heading: 'Manage ERC-20 Token Approvals Carefully',
        paragraphs: [
          'Before a decentralized exchange or DeFi protocol can move your ERC-20 tokens, you grant it an allowance via the approve() function. Granting unlimited allowances to unaudited contracts creates persistent risk if that contract is later exploited.',
          'Whenever possible, approve only the exact amount needed for a transaction and periodically review older approvals.',
        ],
      },
      {
        heading: 'Separate Daily Hot Wallets from Long-Term Vaults',
        paragraphs: [
          'One of the simplest high-impact security habits is maintaining a dedicated burner/interaction wallet with limited funds for testing new dApps, while keeping core holdings on a hardware wallet that never signs unknown messages.',
        ],
        bullets: [
          'Bookmark official explorer and protocol URLs instead of clicking sponsored search ads.',
          'Read EIP-712 typed signature prompts carefully—Permit signatures can authorize token transfers off-chain.',
          'Never enter your 12- or 24-word recovery phrase into any website or support form.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Will HoodScan ever ask me to sign a transaction or enter a seed phrase?',
        answer:
          'Never. HoodScan is strictly a read-only blockchain explorer and educational resource.',
      },
    ],
  },
];

export function getLearnGuideBySlug(slug: string): LearnGuide | undefined {
  return LEARN_GUIDES.find((g) => g.slug === slug);
}
