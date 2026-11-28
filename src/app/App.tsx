import { Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from '@components/ErrorBoundary';
import { Layout } from '@components/Layout';
import { SEO } from '@components/SEO';
import { HomePage } from '@features/home/HomePage';
import { ToolPage } from '@features/tools/ToolPage';
import { ToolsPage } from '@features/tools/ToolsPage';
import { CategoryPage } from '@features/categories/CategoryPage';
import { SearchResultsPage } from '@features/search/SearchResultsPage';
import { NotFoundPage } from '@features/errors/NotFoundPage';
import { PrivacyPage } from '@features/legal/PrivacyPage';
import { TermsPage } from '@features/legal/TermsPage';
import { SecurityPage } from '@features/legal/SecurityPage';
import { AboutPage } from '@features/legal/AboutPage';

export function App() {
  return (
    <ErrorBoundary fallback={<div role="alert">Something went wrong. Please refresh the page.</div>}>
      <SEO />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="tools" element={<ToolsPage />} />
          <Route path="tools/:toolId" element={<ToolPage />} />
          <Route path="categories" element={<CategoryPage />} />
          <Route path="categories/:categoryId" element={<CategoryPage />} />
          <Route path="search" element={<SearchResultsPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="security" element={<SecurityPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}