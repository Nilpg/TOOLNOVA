import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ALL_TOOLS, CATEGORIES, getCategoryById, type ToolManifest, type ToolCategory } from '@tools/registry';
import { Button } from '@components/ui/Button';
import './ToolsPage.css';

export function ToolsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'popular' | 'recent' | 'category'>('category');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredTools = useMemo(() => {
    let result = [...ALL_TOOLS];

    if (selectedCategory !== 'all') {
      result = result.filter(t => t.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'popular':
        result.sort((a, b) => (b.tags.includes('Popular') ? 1 : 0) - (a.tags.includes('Popular') ? 1 : 0));
        break;
      case 'recent':
        result.sort((a, b) => b.version.localeCompare(a.version));
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        result.sort((a, b) => {
          const catA = CATEGORIES.findIndex(c => c.id === a.category);
          const catB = CATEGORIES.findIndex(c => c.id === b.category);
          return catA - catB || a.name.localeCompare(b.name);
        });
    }

    return result;
  }, [searchQuery, selectedCategory, sortBy]);

  const toolsByCategory = useMemo(() => {
    const grouped: Record<string, ToolManifest[]> = {};
    filteredTools.forEach(tool => {
      if (!grouped[tool.category]) grouped[tool.category] = [];
      grouped[tool.category].push(tool);
    });
    return grouped;
  }, [filteredTools]);

  return (
    <div className="tools-page">
      <header className="tools-page__header">
        <div className="container">
          <nav className="tools-page__breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">All Tools</span>
          </nav>
          <h1 className="tools-page__title">All Tools</h1>
          <p className="tools-page__subtitle">
            {ALL_TOOLS.length} tools across {CATEGORIES.length} categories. All free, local, and private.
          </p>
        </div>
      </header>

      <div className="tools-page__toolbar">
        <div className="container">
          <div className="tools-page__toolbar-left">
            <div className="tools-page__search">
              <label htmlFor="tools-search" className="sr-only">Search all tools</label>
              <input
                id="tools-search"
                type="search"
                className="tools-page__search-input"
                placeholder="Search all tools..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                autoComplete="off"
              />
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>

            <div className="tools-page__category-filter">
              <label htmlFor="category-filter" className="sr-only">Filter by category</label>
              <select
                id="category-filter"
                className="tools-page__select"
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value as ToolCategory | 'all')}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.icon} {cat.name} ({cat.toolCount})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="tools-page__toolbar-right">
            <div className="tools-page__sort">
              <label htmlFor="sort-by" className="sr-only">Sort by</label>
              <select
                id="sort-by"
                className="tools-page__select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
              >
                <option value="category">By Category</option>
                <option value="name">Name (A-Z)</option>
                <option value="popular">Popular First</option>
                <option value="recent">Recently Updated</option>
              </select>
            </div>
            <div className="tools-page__view-toggle" role="group" aria-label="View mode">
              <button
                className={`tools-page__view-btn ${viewMode === 'grid' ? 'active' : ''}`}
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
                className={`tools-page__view-btn ${viewMode === 'list' ? 'active' : ''}`}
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

      <main className="tools-page__main">
        <div className="container">
          {filteredTools.length === 0 ? (
            <div className="tools-page__empty">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 12h6M12 9v6" />
              </svg>
              <h2>No tools found</h2>
              <p>Try adjusting your search or filters.</p>
            </div>
          ) : sortBy === 'category' ? (
            <div className="tools-page__by-category">
              {CATEGORIES.filter(cat => toolsByCategory[cat.id]?.length).map(cat => (
                <section key={cat.id} className="tools-page__category-section">
                  <div className="tools-page__category-section-header">
                    <div className="tools-page__category-section-title">
                      <span className="tools-page__category-section-icon" aria-hidden="true">{cat.icon}</span>
                      <h2>{cat.name}</h2>
                      <span className="tools-page__category-section-count">{toolsByCategory[cat.id].length} tools</span>
                    </div>
                    <Link to={`/categories/${cat.id}`} className="tools-page__category-section-link">
                      View all
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                  <div className={`tools-page__tools tools-page__tools--${viewMode}`}>
                    {toolsByCategory[cat.id].map(tool => (
                      <article key={tool.id} className="tools-page__tool-card">
                        <Link to={`/tools/${tool.id}`} className="tools-page__tool-link">
                          <div className="tools-page__tool-icon" aria-hidden="true">
                            {tool.icon}
                          </div>
                          <div className="tools-page__tool-content">
                            <h3 className="tools-page__tool-name">{tool.name}</h3>
                            <p className="tools-page__tool-description">{tool.description}</p>
                            <div className="tools-page__tool-meta">
                              <span className={`tools-page__tool-status tools-page__tool-status--${tool.status}`}>
                                {tool.status}
                              </span>
                            </div>
                            <div className="tools-page__tool-tags">
                              {tool.tags.slice(0, 3).map(tag => (
                                <span key={tag} className="tools-page__tool-tag">{tag}</span>
                              ))}
                              {tool.tags.length > 3 && (
                                <span className="tools-page__tool-tag-more">+{tool.tags.length - 3}</span>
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
                </section>
              ))}
            </div>
          ) : (
            <div className={`tools-page__tools tools-page__tools--${viewMode}`}>
              {filteredTools.map(tool => (
                <article key={tool.id} className="tools-page__tool-card">
                  <Link to={`/tools/${tool.id}`} className="tools-page__tool-link">
                    <div className="tools-page__tool-icon" aria-hidden="true">
                      {tool.icon}
                    </div>
                    <div className="tools-page__tool-content">
                      <h3 className="tools-page__tool-name">{tool.name}</h3>
                      <p className="tools-page__tool-description">{tool.description}</p>
                      <div className="tools-page__tool-meta">
                        <span className="tools-page__tool-category">
                          {getCategoryById(tool.category)?.icon} {getCategoryById(tool.category)?.name}
                        </span>
                        <span className={`tools-page__tool-status tools-page__tool-status--${tool.status}`}>
                          {tool.status}
                        </span>
                      </div>
                      <div className="tools-page__tool-tags">
                        {tool.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="tools-page__tool-tag">{tag}</span>
                        ))}
                        {tool.tags.length > 3 && (
                          <span className="tools-page__tool-tag-more">+{tool.tags.length - 3}</span>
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
    </div>
  );
}