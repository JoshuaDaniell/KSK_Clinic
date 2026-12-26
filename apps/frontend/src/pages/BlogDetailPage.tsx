import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  Clock,
  ExternalLink,
  PhoneCall,
  UserCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { VerifiedNotice } from '../components/VerifiedNotice';
import {
  BLOG_POSTS,
  type BlogPostDetail,
  type BlogPostSummary,
} from '../data/blogs';
import { prepareArticleHtml } from '../lib/blogContent';
import { loadHealthInsightBySlug } from '../lib/bloggerFeed';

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

  const initialPost = useMemo(
    () => (slug ? BLOG_POSTS.find((p) => p.slug === slug) ?? null : null),
    [slug]
  );

  const [post, setPost] = useState<BlogPostDetail | null>(initialPost);
  const [related, setRelated] = useState<BlogPostSummary[]>(() => {
    if (!initialPost) return [];
    const sameCategory = BLOG_POSTS.filter(
      (p) => p.slug !== initialPost.slug && p.categorySlug === initialPost.categorySlug
    );
    const others = BLOG_POSTS.filter(
      (p) => p.slug !== initialPost.slug && p.categorySlug !== initialPost.categorySlug
    );
    return [...sameCategory, ...others].slice(0, 3);
  });
  const [loading, setLoading] = useState<boolean>(!initialPost && Boolean(slug));

  useEffect(() => {
    let active = true;
    if (!slug) {
      setPost(null);
      setRelated([]);
      setLoading(false);
      return;
    }

    const fallbackPost = BLOG_POSTS.find((p) => p.slug === slug) ?? null;
    setPost(fallbackPost);
    setLoading(!fallbackPost);

    loadHealthInsightBySlug(slug)
      .then(({ post: livePost, related: liveRelated }) => {
        if (!active) return;
        if (livePost) {
          setPost(livePost);
          setRelated(liveRelated);
        } else if (!fallbackPost) {
          setPost(null);
          setRelated([]);
        }
      })
      .catch(() => {
        // Keep fallback post if available
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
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

  const { articleHtml, toc, hasInlineImages } = useMemo(() => {
    if (!post) {
      return { articleHtml: '', toc: [], hasInlineImages: false };
    }
    const prepared = prepareArticleHtml(post.content, post.title);
    return {
      articleHtml: prepared.html,
      toc: prepared.toc,
      hasInlineImages: prepared.hasInlineImages,
    };
  }, [post]);

  if (loading && !post) {
    return (
      <>
        <PageHero
          title="Loading Article..."
          subtitle="Fetching the latest article from K.S.K Orthocare Clinic Blog."
          breadcrumbs={[
            { label: 'Health Insights', to: '/blogs' },
            { label: 'Loading' },
          ]}
        />
        <section className="section section--alabaster">
          <div className="container">
            <div className="card" style={{ maxWidth: '560px' }}>
              <p style={{ fontSize: 'var(--text-sm)', margin: 0 }}>
                Loading article content...
              </p>
            </div>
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
              {post.featuredImage && !hasInlineImages && (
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

                <div
                  className="article-body-content"
                  dangerouslySetInnerHTML={{ __html: articleHtml }}
                />

                {post.externalUrl && (
                  <div
                    style={{
                      marginTop: '1.75rem',
                      paddingTop: '1.25rem',
                      borderTop: '1px solid var(--color-border)',
                    }}
                  >
                    <a
                      href={post.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--secondary"
                    >
                      <span>View Original Article on KSK OrthoCare Blog</span>
                      <ExternalLink size={15} aria-hidden="true" />
                    </a>
                  </div>
                )}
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
