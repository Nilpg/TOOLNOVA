import type { ToolManifest, ToolCategory } from '@tools/types';
import { ALL_TOOLS, CATEGORIES, getCategoryById } from '@tools/registry';

export interface SEOData {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'website' | 'article';
  twitterCard: 'summary_large_image' | 'summary';
  structuredData?: object;
}

const BASE_URL = 'https://toolnova.pages.dev';

export function getHomeSEO(): SEOData {
  return {
    title: 'TOOLNOVA — One Universe. Every Tool You Need.',
    description: 'Discover 30+ free online tools for PDF, images, video, finance, development, and more. All processed locally in your browser — private, fast, and free.',
    canonical: BASE_URL,
    ogTitle: 'TOOLNOVA — One Universe. Every Tool You Need.',
    ogDescription: 'Free online tools for PDF, images, video, finance, development, and everyday tasks. Processed locally, no uploads, no tracking.',
    ogImage: `${BASE_URL}/og-home.png`,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'TOOLNOVA',
      url: BASE_URL,
      description: 'One Universe. Every Tool You Need.',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${BASE_URL}/search?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  };
}

export function getToolsIndexSEO(): SEOData {
  return {
    title: 'All Tools — TOOLNOVA',
    description: 'Browse all 30+ free online tools across 11 categories. PDF, images, video, finance, development, and more. All processed locally in your browser.',
    canonical: `${BASE_URL}/tools`,
    ogTitle: 'All Tools — TOOLNOVA',
    ogDescription: '30+ free tools for PDF, images, video, finance, development, and everyday tasks.',
    ogImage: `${BASE_URL}/og-tools.png`,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: ALL_TOOLS.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'SoftwareApplication',
          name: tool.name,
          description: tool.description,
          url: `${BASE_URL}/tools/${tool.id}`,
          applicationCategory: getCategoryDisplayName(tool.category),
          operatingSystem: 'Web Browser',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
      })),
    },
  };
}

export function getToolSEO(tool: ToolManifest): SEOData {
  const url = `${BASE_URL}/tools/${tool.id}`;
  return {
    title: `${tool.name} — TOOLNOVA`,
    description: tool.description,
    canonical: url,
    ogTitle: `${tool.name} — TOOLNOVA`,
    ogDescription: tool.description,
    ogImage: `${BASE_URL}/og-tool-${tool.id}.png`,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      description: tool.description,
      url,
      applicationCategory: getCategoryDisplayName(tool.category),
      operatingSystem: 'Web Browser',
      browserRequirements: 'Modern browser with JavaScript enabled',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      featureList: tool.tags.join(', '),
      screenshot: `${BASE_URL}/og-tool-${tool.id}.png`,
    },
  };
}

export function getCategorySEO(categoryId: ToolCategory): SEOData {
  const category = getCategoryById(categoryId);
  if (!category) return getHomeSEO();

  const url = `${BASE_URL}/categories/${categoryId}`;
  return {
    title: `${category.name} Tools — TOOLNOVA`,
    description: category.description,
    canonical: url,
    ogTitle: `${category.name} Tools — TOOLNOVA`,
    ogDescription: category.description,
    ogImage: `${BASE_URL}/og-category-${categoryId}.png`,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: category.subcategories?.map((sub, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'ItemList',
          name: sub.name,
          description: sub.description,
        },
      })) || [],
    },
  };
}

export function getSearchSEO(query: string): SEOData {
  const url = `${BASE_URL}/search?q=${encodeURIComponent(query)}`;
  return {
    title: `Search: ${query} — TOOLNOVA`,
    description: `Search results for "${query}" — Find the right tool for your task.`,
    canonical: url,
    ogTitle: `Search: ${query} — TOOLNOVA`,
    ogDescription: `Search results for "${query}" across all TOOLNOVA tools.`,
    ogImage: `${BASE_URL}/og-search.png`,
    ogType: 'website',
    twitterCard: 'summary_large_image',
  };
}

export function getPrivacySEO(): SEOData {
  return {
    title: 'Privacy Policy — TOOLNOVA',
    description: 'TOOLNOVA privacy policy. Your data never leaves your device. No tracking, no analytics, no accounts required.',
    canonical: `${BASE_URL}/privacy`,
    ogTitle: 'Privacy Policy — TOOLNOVA',
    ogDescription: 'Your data never leaves your device. No tracking, no analytics, no accounts required.',
    ogImage: `${BASE_URL}/og-privacy.png`,
    ogType: 'website',
    twitterCard: 'summary',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Privacy Policy',
      description: 'TOOLNOVA privacy policy',
    },
  };
}

export function getTermsSEO(): SEOData {
  return {
    title: 'Terms of Service — TOOLNOVA',
    description: 'TOOLNOVA terms of service. Free tools provided as-is without warranty.',
    canonical: `${BASE_URL}/terms`,
    ogTitle: 'Terms of Service — TOOLNOVA',
    ogDescription: 'Terms of service for TOOLNOVA tools.',
    ogImage: `${BASE_URL}/og-terms.png`,
    ogType: 'website',
    twitterCard: 'summary',
  };
}

export function getSecuritySEO(): SEOData {
  return {
    title: 'Security — TOOLNOVA',
    description: 'TOOLNOVA security practices. Local-first processing, no data collection, HTTPS everywhere, open source engines.',
    canonical: `${BASE_URL}/security`,
    ogTitle: 'Security — TOOLNOVA',
    ogDescription: 'How TOOLNOVA keeps your data secure.',
    ogImage: `${BASE_URL}/og-security.png`,
    ogType: 'website',
    twitterCard: 'summary',
  };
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

export function generateSitemap(): string {
  const urls: string[] = [
    BASE_URL,
    `${BASE_URL}/tools`,
    `${BASE_URL}/categories`,
    `${BASE_URL}/search`,
    `${BASE_URL}/privacy`,
    `${BASE_URL}/terms`,
    `${BASE_URL}/security`,
    `${BASE_URL}/about`,
  ];

  ALL_TOOLS.forEach(tool => {
    urls.push(`${BASE_URL}/tools/${tool.id}`);
  });

  CATEGORIES.forEach(cat => {
    urls.push(`${BASE_URL}/categories/${cat.id}`);
  });

  const today = new Date().toISOString().split('T')[0];

  const urlEntries = urls.map(url => `
  <url>
    <loc>${url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${url === BASE_URL ? '1.0' : url.includes('/tools/') || url.includes('/categories/') ? '0.8' : '0.6'}</priority>
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>`;
}