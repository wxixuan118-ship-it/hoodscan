import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLearnGuideBySlug, LEARN_GUIDES } from '@/lib/learn-guides';

export function generateStaticParams() {
  return LEARN_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getLearnGuideBySlug(slug);
  if (!guide) return { title: 'Guide Not Found' };
  const canonical = `https://www.hood-chain.com/learn/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical },
    openGraph: {
      title: guide.title,
      description: guide.description,
      type: 'article',
      url: canonical,
    },
  };
}

export default async function LearnGuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getLearnGuideBySlug(slug);
  if (!guide) notFound();

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    author: { '@type': 'Organization', name: 'HoodScan Research' },
    publisher: { '@type': 'Organization', name: 'HoodScan', url: 'https://www.hood-chain.com' },
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  const moreGuides = LEARN_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <article style={{ maxWidth: 840, margin: '0 auto', padding: '3rem 1.5rem', lineHeight: 1.75 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <div style={{ marginBottom: '1.25rem', fontSize: '0.84rem' }}>
        <Link href="/learn" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
          ← All Robinhood Chain Guides
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', fontSize: '0.78rem' }}>
        <span
          style={{
            color: 'var(--primary)',
            fontWeight: 700,
            background: 'rgba(255,79,46,.12)',
            padding: '0.15rem 0.6rem',
            borderRadius: 999,
          }}
        >
          {guide.category}
        </span>
        <span style={{ color: 'var(--muted)' }}>{guide.readingTime}</span>
        <span style={{ color: 'var(--muted)' }}>Updated {guide.updatedAt}</span>
      </div>

      <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.25, margin: '0 0 1rem' }}>
        {guide.title}
      </h1>
      <p style={{ color: 'var(--muted)', fontSize: '1.05rem', margin: '0 0 2rem' }}>
        {guide.description}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {guide.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, margin: '0 0 0.75rem' }}>
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p) => (
              <p key={p} style={{ color: 'var(--muted)', fontSize: '0.96rem', margin: '0 0 0.85rem' }}>
                {p}
              </p>
            ))}
            {sec.bullets && (
              <ul
                style={{
                  color: 'var(--muted)',
                  fontSize: '0.94rem',
                  paddingLeft: '1.25rem',
                  margin: '0.5rem 0 0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {guide.faqs.length > 0 && (
        <section
          style={{
            marginTop: '2.5rem',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '1.5rem',
          }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem' }}>
            Frequently Asked Questions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {guide.faqs.map((f) => (
              <div key={f.question}>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 700, margin: '0 0 0.25rem' }}>
                  {f.question}
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {guide.relatedLinks.length > 0 && (
        <div
          style={{
            marginTop: '2rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          {guide.relatedLinks.map((rl) => (
            <Link
              key={rl.href}
              href={rl.href}
              style={{
                background: 'var(--primary)',
                color: '#fff',
                padding: '0.55rem 1rem',
                borderRadius: 8,
                fontSize: '0.85rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              {rl.label} →
            </Link>
          ))}
        </div>
      )}

      <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>More Guides</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {moreGuides.map((m) => (
            <Link
              key={m.slug}
              href={`/learn/${m.slug}`}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '1rem',
                textDecoration: 'none',
                color: 'inherit',
                fontSize: '0.88rem',
                fontWeight: 600,
                lineHeight: 1.45,
              }}
            >
              {m.title}
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
