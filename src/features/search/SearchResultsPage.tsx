import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchTools, getTrendingTools, type SearchResponse, type SearchResult } from '@engines/search-engine';
import { Button } from '@components/ui/Button';
import './SearchResultsPage.css';

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
    if (q.trim()) {
      performSearch(q);
    } else {
      setResults(null);
    }
  }, [searchParams]);

  const performSearch = (q: string) => {
    setLoading(true);
    try {
      const response = searchTools({ query: q, limit: 50 });
      setResults(response);
      setSuggestions(response.suggestions);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(true);
    setSelectedSuggestion(-1);

    if (value.trim()) {
      const response = searchTools({ query: value, limit: 50 });
      setResults(response);
      setSuggestions(response.suggestions);
    } else {
      setResults(null);
      setSuggestions([]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setSearchParams({ q: suggestion });
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestion(prev => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestion(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSuggestion >= 0) {
        handleSuggestionClick(suggestions[selectedSuggestion]);
      } else if (query.trim()) {
        setSearchParams({ q: query.trim() });
        setShowSuggestions(false);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedSuggestion(-1);
    }
  };

  const handleBlur = () => {
    setTimeout(() => setShowSuggestions(false), 200);
  };

  const handleFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="search-page">
      <header className="search-page__header">
        <div className="container">
          <nav className="search-page__breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Search</span>
          </nav>
          <h1 className="search-page__title">Search Tools</h1>
        </div>
      </header>

      <main className="search-page__main">
        <div className="container">
          <form className="search-page__search-form" onSubmit={handleSubmit}>
            <label htmlFor="search-input" className="sr-only">Search tools</label>
            <div className="search-page__input-wrapper">
              <input
                ref={inputRef}
                id="search-input"
                type="search"
                className="search-page__input"
                value={query}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                placeholder="Search tools... (e.g., compress PDF, resize image, EMI calculator)"
                autoComplete="off"
                spellCheck={false}
                aria-autocomplete="list"
                aria-controls="search-suggestions"
                aria-expanded={showSuggestions && suggestions.length > 0}
              />
              <Button type="submit" variant="primary" size="lg" disabled={loading || !query.trim()}>
                {loading ? 'Searching...' : 'Search'}
              </Button>
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <ul id="search-suggestions" className="search-page__suggestions" role="listbox">
                {suggestions.map((suggestion, index) => (
                  <li key={suggestion} role="option" aria-selected={index === selectedSuggestion}>
                    <button
                      type="button"
                      className={`search-page__suggestion ${index === selectedSuggestion ? 'selected' : ''}`}
                      onClick={() => handleSuggestionClick(suggestion)}
                      onMouseEnter={() => setSelectedSuggestion(index)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="11" cy="11" r="8" />
                        <path d="M21 21l-4.35-4.35" />
                      </svg>
                      <span>{suggestion}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </form>

          {query.trim() && !loading && results && (
            <div className="search-page__results-info">
              <p>
                {results.total} result{results.total !== 1 ? 's' : ''} found
                {results.took > 0 && <span> in {results.took}ms</span>}
              </p>
            </div>
          )}

          {query.trim() && !loading && results && results.total === 0 && (
            <div className="search-page__no-results">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <h2>No tools found for &ldquo;{query}&rdquo;</h2>
              <p>Try different keywords or browse categories below.</p>
              <div className="search-page__trending-fallback">
                <h3>Trending Searches</h3>
                <div className="search-page__trending-tags">
                  {getTrendingTools(6).map(tool => (
                    <Button key={tool.id} variant="outline" size="sm" asChild>
                      <Link to={`/tools/${tool.id}`}>{tool.name}</Link>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {query.trim() && !loading && results && results.results.length > 0 && (
            <div className="search-page__results">
              {results.results.map((result, index) => (
                <article key={result.tool.id} className="search-page__result">
                  <Link to={`/tools/${result.tool.id}`} className="search-page__result-link">
                    <div className="search-page__result-rank">{index + 1}</div>
                    <div className="search-page__result-content">
                      <h3 className="search-page__result-name">
                        {result.tool.icon} {result.highlight.name || result.tool.name}
                      </h3>
                      <p className="search-page__result-description" dangerouslySetInnerHTML={{ __html: result.highlight.description || result.tool.description }} />
                      <div className="search-page__result-meta">
                        <span className="search-page__result-category">{getCategoryDisplayName(result.tool.category)}</span>
                        {result.tool.subcategory && (
                          <span className="search-page__result-subcategory">{result.tool.subcategory}</span>
                        )}
                        <span className={`search-page__result-status search-page__result-status--${result.tool.status}`}>
                          {result.tool.status}
                        </span>
                      </div>
                      <div className="search-page__result-tags">
                        {result.tool.tags.slice(0, 4).map(tag => (
                          <span key={tag} className="search-page__result-tag">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </Link>
                  <div className="search-page__result-score" aria-label={`Relevance score: ${result.score}`}>
                    {result.score}
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/tools/${result.tool.id}`}>Open Tool</Link>
                  </Button>
                </article>
              ))}
            </div>
          )}

          {!query.trim() && (
            <div className="search-page__trending">
              <h2 className="search-page__trending-title">Trending Tools</h2>
              <div className="search-page__trending-grid">
                {getTrendingTools(8).map(tool => (
                  <Link key={tool.id} to={`/tools/${tool.id}`} className="search-page__trending-card">
                    <span className="search-page__trending-icon" aria-hidden="true">{tool.icon}</span>
                    <h3 className="search-page__trending-name">{tool.name}</h3>
                    <p className="search-page__trending-description">{tool.description}</p>
                    <div className="search-page__trending-meta">
                      <span className="search-page__trending-category">{getCategoryDisplayName(tool.category)}</span>
                      <span className={`search-page__trending-status search-page__trending-status--${tool.status}`}>
                        {tool.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="search-page__cta">
                <Button variant="secondary" size="md" asChild>
                  <Link to="/tools">View All Tools</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function getCategoryDisplayName(category: string): string {
  const names: Record<string, string> = {
    pdf: 'PDF & Documents',
    images: 'Images & Photos',
    video: 'Audio & Video',
    audio: 'Audio Tools',
    ai: 'AI Productivity',
    business: 'Business & Office',
    career: 'Career & Resume',
    education: 'Education',
    finance: 'Finance',
    developer: 'Developer Tools',
    utilities: 'Daily Utilities',
  };
  return names[category] || category;
}