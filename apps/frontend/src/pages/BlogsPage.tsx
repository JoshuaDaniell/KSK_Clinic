import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Search,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { VerifiedNotice } from '../components/VerifiedNotice';
import {
  type BlogCategory,
  type BlogPostDetail,
  type BlogPostSummary,
  BLOGGER_BLOG_URL,
  BLOG_CATEGORIES,
  BLOG_POSTS,
} from '../data/blogs';
import { stripHtmlTags } from '../lib/blogContent';
import { loadHealthInsights } from '../lib/bloggerFeed';

const PAGE_SIZE = 9;

function formatPublishedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function BlogsPage() {
  const [posts, setPosts] = useState<Array<BlogPostSummary | BlogPostDetail>>(BLOG_POSTS);
  const [categories, setCategories] = useState<BlogCategory[]>(BLOG_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  useEffect(() => {
    let active = true;
    loadHealthInsights()
      .then(({ categories: liveCategories, posts: livePosts }) => {
        if (!active) return;
        if (livePosts.length > 0) {
          setPosts(livePosts);
        }
        if (liveCategories.length > 0) {
          setCategories(liveCategories);
        }
      })
      .catch(() => {
        // Keep bundled Blogger snapshot on error
      });
    return () => {
      active = false;
    };
  }, []);

  // Reset pagination whenever search changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((post) => {
      const keywordMatch = post.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false;
      const contentMatch =
        'content' in post && typeof post.content === 'string'
          ? stripHtmlTags(post.content).toLowerCase().includes(q)
          : false;

      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.categoryName.toLowerCase().includes(q) ||
        keywordMatch ||
        contentMatch
      );
    });
  }, [posts, searchQuery]);

  const featuredPost = useMemo(() => {
    if (searchQuery.trim()) return null;
    return posts.find((p) => p.isFeatured) ?? posts[0] ?? null;
  }, [posts, searchQuery]);

  const listPosts = useMemo(() => {
    if (!featuredPost) return filteredPosts;
    return filteredPosts.filter((p) => p.id !== featuredPost.id);
  }, [filteredPosts, featuredPost]);

  const paginatedPosts = useMemo(
    () => listPosts.slice(0, visibleCount),
    [listPosts, visibleCount]
  );

  const hasMore = visibleCount < listPosts.length;

  return (
    <>
      <PageHero
        title="Health Insights & Medical Knowledge"
        subtitle="Patient education, orthopaedic care guides, and recovery journeys published on the official K.S.K Orthocare Clinic Blog."
        breadcrumbs={[{ label: 'Health Insights' }]}
      />

      <section className="section section--alabaster">
        <div className="container">
          <div style={{ marginBottom: '1.5rem' }}>
            <VerifiedNotice
              title="Connected to Official K.S.K Orthocare Clinic Blog"
              message={`Articles on this page sync directly with ${BLOGGER_BLOG_URL}. General medical information is for patient education and does not replace an in-person clinical evaluation.`}
            />
          </div>

          {/* Search */}
          <div className="blog-toolbar">
            <div className="blog-search-box">
              <Search size={16} className="blog-search-box__icon" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, medical topic, category, or keyword..."
                aria-label="Search health insights articles"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="blog-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Featured Health Article Section */}
          {featuredPost && (
            <article className="blog-featured-card">
              <div className="blog-featured-card__media">
                {featuredPost.featuredImage && (
                  <img
                    src={featuredPost.featuredImage}
                    alt={featuredPost.imageAlt || featuredPost.title}
                    loading="eager"
                  />
                )}
              </div>

              <div className="blog-featured-card__body">
                <div className="blog-meta-row">
                  <span className="blog-featured-pill">
                    <Sparkles size={12} aria-hidden="true" />
                    <span>Featured Article</span>
                  </span>
                  <span className="blog-cat-badge">{featuredPost.categoryName}</span>
                </div>

                <h2 className="blog-featured-card__title">{featuredPost.title}</h2>
                <p className="blog-featured-card__excerpt">{featuredPost.excerpt}</p>

                <div className="blog-meta-row" style={{ marginBottom: '1.125rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={13} aria-hidden="true" />
                    <span>{formatPublishedDate(featuredPost.publishedAt)}</span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Clock size={13} aria-hidden="true" />
                    <span>{featuredPost.readingTimeMinutes} min read</span>
                  </span>
                </div>

                <div>
                  <Link
                    to={`/blogs/${featuredPost.slug}`}
                    className="btn btn--primary"
                  >
                    <span>Read Full Article</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Articles Header */}
          <SectionHeader
            eyebrow="Medical Knowledge Library"
            title={
              !searchQuery.trim()
                ? 'Latest Health Insights'
                : 'Matching Health Articles'
            }
          />

          {/* 3-Column Editorial Article Grid */}
          {paginatedPosts.length === 0 && !featuredPost ? (
            <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.5rem' }}>
                No matching health articles found
              </h3>
              <p
                style={{
                  fontSize: 'var(--text-sm)',
                  maxWidth: '460px',
                  margin: '0 auto 1.25rem',
                }}
              >
                No articles matched "{searchQuery}". Try another
                medical keyword or browse all topics.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setSearchQuery('');
                }}
              >
                Clear Search & Show All Topics
              </button>
            </div>
          ) : (
            <>
              <div className="blog-grid">
                {paginatedPosts.map((post) => (
                  <article key={post.id} className="blog-card">
                    {post.featuredImage && (
                      <Link
                        to={`/blogs/${post.slug}`}
                        className="blog-card__media"
                        aria-label={`Read ${post.title}`}
                      >
                        <img
                          src={post.featuredImage}
                          alt={post.imageAlt || post.title}
                          loading="lazy"
                        />
                      </Link>
                    )}

                    <div className="blog-card__body">
                      <div className="blog-meta-row">
                        <span className="blog-cat-badge">{post.categoryName}</span>
                      </div>

                      <h3 className="blog-card__title">
                        <Link to={`/blogs/${post.slug}`}>{post.title}</Link>
                      </h3>

                      <p className="blog-card__excerpt">{post.excerpt}</p>

                      <div className="blog-card__footer">
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--color-steel-muted)',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Calendar size={12} aria-hidden="true" />
                            <span>{formatPublishedDate(post.publishedAt)}</span>
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Clock size={12} aria-hidden="true" />
                            <span>{post.readingTimeMinutes} min</span>
                          </span>
                        </div>

                        <Link
                          to={`/blogs/${post.slug}`}
                          className="role-card__link"
                          style={{ fontWeight: 700, fontSize: 'var(--text-xs)', flexShrink: 0 }}
                        >
                          <span>Read Article</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Load More Bar */}
              {hasMore && (
                <div className="blog-pagination-bar">
                  <button
                    type="button"
                    className="btn btn--navy"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  >
                    <span>Load More Articles</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Popular Health Topics Footer Strip */}
      <section className="section section--white">
        <div className="container">
          <SectionHeader
            eyebrow="Browse by Specialty"
            title="Popular Health Topics"
            lead="Jump directly to any of our 10 health education categories."
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
            {categories.map((cat) => (
              <button
                key={`topic-${cat.id}`}
                type="button"
                onClick={() => {
                  setSearchQuery(cat.name);
                  window.scrollTo({ top: 240, behavior: 'smooth' });
                }}
                className="service-dept-chip"
                style={{ padding: '0.55rem 0.9rem', fontSize: 'var(--text-sm)' }}
              >
                <Tag size={14} style={{ color: 'var(--color-teal)' }} aria-hidden="true" />
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          <div
            className="highlight-panel"
            style={{
              marginTop: '2.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <BookOpen size={20} style={{ color: 'var(--color-teal)' }} aria-hidden="true" />
              <div>
                <strong style={{ color: 'var(--color-navy)', fontSize: 'var(--text-sm)' }}>
                  Have questions for a specialist?
                </strong>
                <p style={{ fontSize: 'var(--text-xs)' }}>
                  Schedule an outpatient consultation at K.S.K Orthocare Clinic, Avadi.
                </p>
              </div>
            </div>
            <Link to="/book-appointment" className="btn btn--primary">
              Book Appointment
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
