import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Search, X, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { SubdomainLink } from '../components/common/SubdomainLink';
import { getBlogs, subscribeToBlogs, resolveBlogImageUrl } from '../services/blogService';

const PAGE_SIZE = 12;

function BlogCardImage({ src, alt, eager = false }) {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = resolveBlogImageUrl(src);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return (
      <div className="relative w-full aspect-[16/9] bg-secondary border-b border-border/60 flex items-center justify-center text-xs text-muted-foreground font-mono shrink-0">
        WWI Editorial
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[16/9] overflow-hidden bg-secondary border-b border-border/60 shrink-0">
      <img
        src={resolvedSrc}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}

export function BlogsPage() {
  const [posts, setPosts] = useState(() => getBlogs({ includeHidden: false }));
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    // Initial fetch and real-time subscription
    setPosts(getBlogs({ includeHidden: false }));
    const unsubscribe = subscribeToBlogs((updated) => {
      setPosts(updated.filter(p => !p.hidden));
    });
    return unsubscribe;
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchKeyword, selectedCategory]);

  // Collect all unique keywords / topics from all posts
  const availableKeywords = useMemo(() => {
    const set = new Set();
    posts.forEach((p) => {
      if (p.category && typeof p.category === 'string' && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [posts]);

  // Filter by selected category pill + search keyword across title, category, description, author, and content
  const searchedPosts = useMemo(() => {
    const catQuery = selectedCategory.trim().toLowerCase();
    const query = searchKeyword.trim().toLowerCase();

    return posts.filter((p) => {
      if (catQuery && (p.category || '').trim().toLowerCase() !== catQuery) {
        return false;
      }
      if (!query) return true;
      const title = (p.title || '').toLowerCase();
      const category = (p.category || '').toLowerCase();
      const desc = (p.shortDescription || '').toLowerCase();
      const author = (p.author || '').toLowerCase();
      const content = (p.content || '').toLowerCase();
      return (
        title.includes(query) ||
        category.includes(query) ||
        desc.includes(query) ||
        author.includes(query) ||
        content.includes(query)
      );
    });
  }, [posts, searchKeyword, selectedCategory]);

  const displayedPosts = useMemo(() => {
    return searchedPosts.slice(0, visibleCount);
  }, [searchedPosts, visibleCount]);

  const hasMore = searchedPosts.length > visibleCount;
  const remainingCount = Math.max(0, searchedPosts.length - visibleCount);
  const nextBatchSize = Math.min(PAGE_SIZE, remainingCount);

  const handleClearSearch = () => {
    setSearchKeyword('');
    setSelectedCategory('');
  };

  return (
    <>
      <PageHero
        title="WWI Tech Blog &amp; Insights"
        description="Engineering articles, modern web &amp; mobile architecture patterns, and product updates from the builders at Work Wizards Innovations."
      />

      <section className="px-4 sm:px-6 py-8 sm:py-16">
        <div className="max-w-6xl mx-auto">
          {/* Search Keyword for Blog */}
          {posts.length > 0 && (
            <div className="mb-8 sm:mb-10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Search Keyword Input */}
                <div className="w-full md:max-w-md">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" /> Search Keyword for Blog
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      list="blog-keyword-suggestions"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      placeholder="Search keyword for blog (e.g. AI, React, Architecture)..."
                      className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground transition"
                    />
                    {searchKeyword && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-full transition"
                        title="Clear search"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <datalist id="blog-keyword-suggestions">
                      {availableKeywords.map((kw) => (
                        <option key={kw} value={kw} />
                      ))}
                    </datalist>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Search articles by keyword, title, topic, or content.
                  </p>
                </div>

                {/* Article Count */}
                <div className="text-xs text-muted-foreground self-start md:self-end">
                  Showing{' '}
                  <span className="font-semibold text-foreground">
                    {displayedPosts.length}
                    {displayedPosts.length < searchedPosts.length ? ` of ${searchedPosts.length}` : ''}
                  </span>{' '}
                  {searchedPosts.length === 1 ? 'article' : 'articles'}
                  {selectedCategory && (
                    <span className="ml-1 text-foreground/80 font-medium">
                      in {selectedCategory}
                    </span>
                  )}
                  {searchKeyword && (
                    <span className="ml-1 text-foreground/80 font-medium">
                      for keyword "{searchKeyword}"
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Keywords / Topics */}
              {availableKeywords.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <span className="text-xs font-medium text-muted-foreground mr-1">
                    Topics:
                  </span>
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                      !selectedCategory && !searchKeyword.trim()
                        ? 'bg-foreground text-background border-foreground shadow-xs'
                        : 'bg-card text-muted-foreground border-border hover:border-foreground/40 hover:text-foreground'
                    }`}
                  >
                    All ({posts.length})
                  </button>
                  {availableKeywords.map((kw) => {
                    const isActive = selectedCategory.trim().toLowerCase() === kw.toLowerCase();
                    const count = posts.filter((p) => {
                      return (p.category || '').trim().toLowerCase() === kw.toLowerCase();
                    }).length;
                    return (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => setSelectedCategory(isActive ? '' : kw)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                          isActive
                            ? 'bg-foreground text-background border-foreground shadow-xs'
                            : 'bg-card text-muted-foreground border-border hover:border-foreground/40 hover:text-foreground'
                        }`}
                      >
                        {kw} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {posts.length === 0 ? (
            <div className="text-center py-16 border border-border rounded-2xl bg-card">
              <Sparkles className="w-6 h-6 mx-auto text-muted-foreground/60 mb-2" />
              <p className="text-muted-foreground">
                No articles published yet — check back soon!
              </p>
            </div>
          ) : searchedPosts.length === 0 ? (
            <div className="text-center py-16 border border-border rounded-2xl bg-card">
              <p className="text-foreground font-semibold">
                No articles found for keyword "{searchKeyword}"
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Try searching for a different keyword or view all articles.
              </p>
              <button
                type="button"
                onClick={handleClearSearch}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
              >
                Clear Search <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {displayedPosts.map((post, idx) => {
                    const postUrl = `/${post.slug}`;
                    const formattedDate = post.createdAt
                      ? new Date(post.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })
                      : null;

                    return (
                      <motion.div
                        key={post.id || post.slug}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min((idx % 6) * 0.05, 0.25) }}
                        className="h-full"
                      >
                        <SubdomainLink
                          subdomain="blog"
                          to={postUrl}
                          className="group rounded-2xl bg-card border border-border overflow-hidden hover:border-foreground/40 hover:shadow-md transition-all h-full flex flex-col"
                        >
                          <BlogCardImage
                            src={post.featuredImage}
                            alt={post.title}
                            eager={idx < 4}
                          />

                          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mb-2">
                                {post.category && (
                                  <span className="uppercase tracking-wider font-semibold truncate">
                                    {post.category}
                                  </span>
                                )}
                                {formattedDate && (
                                  <span className="inline-flex items-center gap-1 shrink-0">
                                    <Calendar className="w-3 h-3" />
                                    {formattedDate}
                                  </span>
                                )}
                              </div>

                              <h2 className="mt-1 font-bold text-base sm:text-lg text-foreground group-hover:underline line-clamp-2 leading-snug">
                                {post.title}
                              </h2>

                              {post.shortDescription && (
                                <p className="mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                                  {post.shortDescription}
                                </p>
                              )}
                            </div>

                            <div className="mt-4 sm:mt-5 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-semibold text-foreground">
                              <span>Read Article</span>
                              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                            </div>
                          </div>
                        </SubdomainLink>
                      </motion.div>
                    );
                  })}
              </div>

              {/* Pagination Controls to Browse All Blogs */}
              {(hasMore || visibleCount > PAGE_SIZE) && (
                <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-3">
                  {hasMore && (
                    <>
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background text-xs sm:text-sm font-semibold hover:opacity-90 active:scale-95 transition-all shadow-md group cursor-pointer"
                      >
                        <span>Load {nextBatchSize} More ({remainingCount} remaining)</span>
                        <ChevronDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleCount(searchedPosts.length)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-card border border-border text-foreground text-xs sm:text-sm font-medium hover:border-foreground/40 active:scale-95 transition-all shadow-xs cursor-pointer"
                      >
                        <span>Show All ({searchedPosts.length})</span>
                      </button>
                    </>
                  )}
                  {!hasMore && visibleCount > PAGE_SIZE && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount(PAGE_SIZE)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-card border border-border text-foreground text-xs sm:text-sm font-medium hover:border-foreground/40 active:scale-95 transition-all shadow-xs group cursor-pointer"
                    >
                      <span>Show Less</span>
                      <ChevronUp className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default BlogsPage;
