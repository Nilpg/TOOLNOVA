import { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { getCategoryById, getToolsByCategory, CATEGORIES, type ToolManifest, type ToolCategory } from '@tools/registry';
import { Button } from '@components/ui/Button';
import './CategoryPage.css';

export function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'popular' | 'recent'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const category = categoryId ? getCategoryById(categoryId as ToolCategory) : null;
  const tools = categoryId ? getToolsByCategory(categoryId as ToolCategory) : [];

  const filteredTools = useMemo(() => {
    let result = [...tools];

    if (selectedSubcategory !== 'all' && category?.subcategories) {
      result = result.filter(t => t.subcategory === selectedSubcategory);
    }

    switch (sortBy) {
      case 'popular':
        result.sort((a, b) => (b.tags.includes('Popular') ? 1 : 0) - (a.tags.includes('Popular') ? 1 : 0));
        break;
      case 'recent':
        result.sort((a, b) => b.version.localeCompare(a.version));
        break;
      default:
        result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [tools, selectedSubcategory, sortBy]);

  const handleSearch = (query: string) => {
    setSearchParams({ q: query });
  };

  if (!category) {
    return (
      <div className="category-page">
        <div className="container">
          <div className="category-page__not-found">
            <h1>Category Not Found</h1>
            <p>The category "{categoryId}" does not exist.</p>
            <Link to="/categories">Browse all categories</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="category-page">
      <header className="category-page__header">
        <div className="container">
          <nav className="category-page__breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/categories">Categories</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{category.name}</span>
          </nav>
          <h1 className="category-page__title">
            {category.icon} {category.name}
          </h1>
          <p className="category-page__description">{category.description}</p>
        </div>
      </header>

      <div className="category-page__toolbar">
        <div className="container">
          <div className="category-page__toolbar-left">
            {category.subcategories && category.subcategories.length > 0 && (
              <div className="category-page__subcategory-filter">
                <label htmlFor="subcategory-filter" className="sr-only">Filter by subcategory</label>
                <select
                  id="subcategory-filter"
                  className="category-page__select"
                  value={selectedSubcategory}
                  onChange={e => setSelectedSubcategory(e.target.value)}
                >
                  <option value="all">All Subcategories</option>
                  {category.subcategories.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="category-page__sort">
              <label htmlFor="sort-by" className="sr-only">Sort by</label>
              <select
                id="sort-by"
                className="category-page__select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
              >
                <option value="name">Name (A-Z)</option>
                <option value="popular">Popular First</option>
                <option value="recent">Recently Updated</option>
              </select>
            </div>
          </div>
          <div className="category-page__toolbar-right">
            <div className="category-page__view-toggle" role="group" aria-label="View mode">
              <button
                className={`category-page__view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                aria-label="Grid view"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </button>
              <button
                className={`category-page__view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                aria-label="List view"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="category-page__main">
        <div className="container">
          {filteredTools.length === 0 ? (
            <div className="category-page__empty">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 12h6M12 9v6" />
              </svg>
              <h2>No tools found</h2>
              <p>Try adjusting your filters or browse all tools in this category.</p>
            </div>
          ) : (
            <div className={`category-page__tools category-page__tools--${viewMode}`}>
              {filteredTools.map(tool => (
                <article key={tool.id} className="category-page__tool-card">
                  <Link to={`/tools/${tool.id}`} className="category-page__tool-link">
                    <div className="category-page__tool-icon" aria-hidden="true">
                      {tool.icon}
                    </div>
                    <div className="category-page__tool-content">
                      <h3 className="category-page__tool-name">{tool.name}</h3>
                      <p className="category-page__tool-description">{tool.description}</p>
                      <div className="category-page__tool-meta">
                        <span className="category-page__tool-status category-page__tool-status--{tool.status}">{tool.status}</span>
                        {tool.subcategory && category.subcategories && (
                          <span className="category-page__tool-subcategory">
                            {category.subcategories.find(s => s.id === tool.subcategory)?.name || tool.subcategory}
                          </span>
                        )}
                      </div>
                      <div className="category-page__tool-tags">
                        {tool.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="category-page__tool-tag">{tag}</span>
                        ))}
                        {tool.tags.length > 3 && (
                          <span className="category-page__tool-tag-more">+{tool.tags.length - 3}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/tools/${tool.id}`}>Open</Link>
                  </Button>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      <section className="category-page__related" aria-labelledby="related-title">
        <div className="container">
          <h2 id="related-title" className="category-page__related-title">Other Categories</h2>
          <div className="category-page__related-grid">
            {CATEGORIES.filter(c => c.id !== category.id).slice(0, 6).map(cat => (
              <Link key={cat.id} to={`/categories/${cat.id}`} className="category-page__related-card">
                <span className="category-page__related-icon" aria-hidden="true">{cat.icon}</span>
                <span className="category-page__related-name">{cat.name}</span>
                <span className="category-page__related-count">{cat.toolCount} tools</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}