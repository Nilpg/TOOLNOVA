import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getHomeSEO, getToolsIndexSEO, getToolSEO, getCategorySEO, getSearchSEO, getPrivacySEO, getTermsSEO, getSecuritySEO, type SEOData } from '@lib/seo';
import { getToolById, getCategoryById, type ToolCategory } from '@tools/registry';
import { useSearchParams } from 'react-router-dom';

export function SEO() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const seoData = useMemo(() => {
    const path = location.pathname;

    if (path === '/') {
      return getHomeSEO();
    }

    if (path === '/tools') {
      return getToolsIndexSEO();
    }

    if (path.startsWith('/tools/')) {
      const toolId = path.split('/tools/')[1];
      const tool = getToolById(toolId);
      if (tool) return getToolSEO(tool);
      return getHomeSEO();
    }

    if (path === '/categories') {
      return getCategorySEO('pdf' as ToolCategory); // fallback
    }

    if (path.startsWith('/categories/')) {
      const categoryId = path.split('/categories/')[1] as ToolCategory;
      return getCategorySEO(categoryId);
    }

    if (path === '/search') {
      const query = searchParams.get('q') || '';
      return getSearchSEO(query);
    }

    if (path === '/privacy') {
      return getPrivacySEO();
    }

    if (path === '/terms') {
      return getTermsSEO();
    }

    if (path === '/security') {
      return getSecuritySEO();
    }

    return getHomeSEO();
  }, [location.pathname, searchParams]);

  return (
    <Helmet>
      <html lang="en" />
      <title>{seoData.title}</title>
      <meta name="description" content={seoData.description} />
      <link rel="canonical" href={seoData.canonical} />

      <meta property="og:title" content={seoData.ogTitle} />
      <meta property="og:description" content={seoData.ogDescription} />
      <meta property="og:image" content={seoData.ogImage} />
      <meta property="og:type" content={seoData.ogType} />
      <meta property="og:url" content={seoData.canonical} />
      <meta property="og:site_name" content="TOOLNOVA" />

      <meta name="twitter:card" content={seoData.twitterCard} />
      <meta name="twitter:title" content={seoData.ogTitle} />
      <meta name="twitter:description" content={seoData.ogDescription} />
      <meta name="twitter:image" content={seoData.ogImage} />
      <meta name="twitter:site" content="@toolnova" />

      <meta name="theme-color" content="#1e3a5f" />
      <meta name="color-scheme" content="light dark" />

      {seoData.structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(seoData.structuredData) }}
        />
      )}

      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
      <link rel="dns-prefetch" href="https://fonts.gstatic.com" />

      <link rel="manifest" href="/manifest.webmanifest" />
      <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    </Helmet>
  );
}

function useMemo<T>(factory: () => T, deps: any[]): T {
  // Simple memo for this component - in real app would use React.useMemo
  return factory();
}