import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  Clock,
  PhoneCall,
  UserCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { VerifiedNotice } from '../components/VerifiedNotice';
import {
  type BlogPostDetail,
  type BlogPostSummary,
  SAMPLE_BLOG_POSTS,
} from '../data/blogs';
import { api } from '../lib/api';

interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPostDetail | null>(null);
  const [related, setRelated] = useState<BlogPostSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);

    api
      .getBlogPostBySlug(slug)
      .then((res) => {
        if (!active) return;
        setPost(res.post);
        setRelated(res.related);
      })
      .catch(() => {
        if (!active) return;
        const sample = SAMPLE_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
        setPost(sample);
        if (sample) {
          setRelated(
            SAMPLE_BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3)
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    const prevTitle = document.title;
    document.title = post.seoTitle || `${post.title} | K.S.K Orthocare Clinic`;
    return () => {
      document.title = prevTitle;
    };
  }, [post]);

  const { blocks, toc } = useMemo(() => {
    if (!post) return { blocks: [], toc: [] as TocHeading[] };
    const lines = post.content.split(/\r?\n/);
    const parsedBlocks: Array<
      | { type: 'h2' | 'h3'; text: string; id: string }
      | { type: 'p'; text: string }
    > = [];
    const headings: TocHeading[] = [];

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      if (line.startsWith('### ')) {
        const text = line.slice(4).trim();
        const id = slugifyHeading(text);
        headings.push({ id, text, level: 3 });
        parsedBlocks.push({ type: 'h3', text, id });
      } else if (line.startsWith('## ')) {
        const text = line.slice(3).trim();
        const id = slugifyHeading(text);
        headings.push({ id, text, level: 2 });
        parsedBlocks.push({ type: 'h2', text, id });
      } else {
        parsedBlocks.push({ type: 'p', text: line });
      }
    }

    return { blocks: parsedBlocks, toc: headings };
  }, [post]);

  if (loading) {
    return (
      <>
        <PageHero
          title="Health Insights"
          subtitle="Loading medical article..."
          breadcrumbs={[
            { label: 'Health Insights', to: '/blogs' },
            { label: 'Loading' },
          ]}
        />
        <section className="section section--alabaster">
          <div className="container">
            <p>Loading article content...</p>
          </div>
        </section>
      </>
    );
  }

  if (!post) {
    return (
      <>
        <PageHero
          title="Article Not Found"
          subtitle="The requested Health Insights article could not be found."
          breadcrumbs={[
            { label: 'Health Insights', to: '/blogs' },
            { label: 'Not Found' },
          ]}
        />
        <section className="section section--alabaster">
          <div className="container">
            <div className="card" style={{ maxWidth: '560px' }}>
              <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.6rem' }}>
                Browse Health Insights
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1.25rem' }}>
                Explore our educational articles across orthopaedics, rehabilitation,
                and family health.
              </p>
              <Link to="/blogs" className="btn btn--primary">
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to Health Insights</span>
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        title={post.title}
        subtitle={post.excerpt}
        breadcrumbs={[
          { label: 'Health Insights', to: '/blogs' },
          { label: post.categoryName },
        ]}
      />

      <section className="section section--alabaster">
        <div className="container article-layout">
          <div>
            <article className="article-paper">
              {post.featuredImage && (
                <img
                  src={post.featuredImage}
                  alt={post.imageAlt || post.title}
                  className="article-hero-img"
                />
              )}

              <div className="article-prose">
                <div className="blog-meta-row" style={{ marginBottom: '1.25rem' }}>
                  <span className="blog-cat-badge">{post.categoryName}</span>
                  {post.authorName && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <UserCheck size={13} aria-hidden="true" />
                      <span>{post.authorName}</span>
                    </span>
                  )}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={13} aria-hidden="true" />
                    <span>{formatDate(post.publishedAt)}</span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={13} aria-hidden="true" />
                    <span>{post.readingTimeMinutes} min read</span>
                  </span>
                </div>

                {post.isSample && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <VerifiedNotice
                      title="Sample Educational Content"
                      message="This article is sample educational content prepared for development and editorial formatting. Medical content is reviewed and approved by qualified clinicians before clinical publication."
                    />
                  </div>
                )}

                {blocks.map((block, index) => {
                  if (block.type === 'h2') {
                    return (
                      <h2 key={`${block.id}-${index}`} id={block.id}>
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'h3') {
                    return (
                      <h3 key={`${block.id}-${index}`} id={block.id}>
                        {block.text}
                      </h3>
                    );
                  }
                  return <p key={`p-${index}`}>{block.text}</p>;
                })}
              </div>
            </article>

            {related.length > 0 && (
              <div style={{ marginTop: '2.5rem' }}>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '1.125rem' }}>
                  Related Health Insights
                </h2>
                <div className="blog-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
                  {related.map((rel) => (
                    <article key={rel.id} className="blog-card">
                      {rel.featuredImage && (
                        <Link to={`/blogs/${rel.slug}`} className="blog-card__media">
                          <img
                            src={rel.featuredImage}
                            alt={rel.imageAlt || rel.title}
                            loading="lazy"
                          />
                        </Link>
                      )}
                      <div className="blog-card__body">
                        <div className="blog-meta-row">
                          <span className="blog-cat-badge">{rel.categoryName}</span>
                        </div>
                        <h3 className="blog-card__title" style={{ fontSize: 'var(--text-base)' }}>
                          {rel.title}
                        </h3>
                        <Link
                          to={`/blogs/${rel.slug}`}
                          className="role-card__link"
                          style={{ marginTop: 'auto', fontWeight: 700, fontSize: 'var(--text-xs)' }}
                        >
                          <span>Read Article</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside aria-label="Article navigation and clinic contact">
            {toc.length >= 2 && (
              <div className="toc-box">
                <h3 style={{ fontSize: 'var(--text-sm)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  In This Article
                </h3>
                <nav className="toc-list" aria-label="Table of contents">
                  {toc.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className="toc-link"
                      style={heading.level === 3 ? { paddingLeft: '1.125rem', fontSize: 'var(--text-xs)' } : undefined}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <div className="dept-sidebar-card dept-sidebar-card--navy">
              <p
                className="section-header__eyebrow"
                style={{ color: 'var(--color-teal-light)' }}
              >
                K.S.K Orthocare Clinic
              </p>
              <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
                Consult Our Specialists
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', marginBottom: '1.25rem' }}>
                Have questions about a symptom or recovery plan? Visit our Avadi
                clinic or request an appointment online.
              </p>
              <div style={{ display: 'grid', gap: '0.625rem' }}>
                <Link to="/book-appointment" className="btn btn--primary">
                  <CalendarPlus size={15} aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>
                <Link to="/contact" className="btn btn--outline-light">
                  <PhoneCall size={15} aria-hidden="true" />
                  <span>Contact Clinic</span>
                </Link>
              </div>
            </div>

            <Link
              to="/blogs"
              className="btn btn--outline"
              style={{ width: '100%' }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Health Insights</span>
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
