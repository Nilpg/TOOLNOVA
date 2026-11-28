import { describe, it, expect } from 'vitest';
import { searchTools, getTrendingTools, getRecentTools, getToolsByCategory, getAllCategories } from '@engines/search-engine';

describe('Search Engine', () => {
  it('should initialize and search', () => {
    const results = searchTools({ query: 'pdf' });
    expect(results.results.length).toBeGreaterThan(0);
    expect(results.query).toBe('pdf');
    expect(results.total).toBeGreaterThan(0);
    expect(results.took).toBeGreaterThanOrEqual(0);
  });

  it('should return all tools for empty query', () => {
    const results = searchTools({ query: '' });
    expect(results.total).toBeGreaterThan(20);
  });

  it('should filter by category', () => {
    const results = searchTools({ query: 'compress', category: 'pdf' });
    expect(results.results.every(r => r.tool.category === 'pdf')).toBe(true);
  });

  it('should filter by tags', () => {
    const results = searchTools({ query: '', tags: ['Popular'] });
    expect(results.results.every(r => r.tool.tags.includes('Popular'))).toBe(true);
  });

  it('should filter by status', () => {
    const results = searchTools({ query: '', status: ['stable'] });
    expect(results.results.every(r => r.tool.status === 'stable')).toBe(true);
  });

  it('should paginate results', () => {
    const page1 = searchTools({ query: '', limit: 5, offset: 0 });
    const page2 = searchTools({ query: '', limit: 5, offset: 5 });
    expect(page1.results.length).toBeLessThanOrEqual(5);
    expect(page2.results.length).toBeLessThanOrEqual(5);
    expect(page1.results[0].tool.id).not.toBe(page2.results[0].tool.id);
  });

  it('should generate suggestions', () => {
    const results = searchTools({ query: 'ima' });
    expect(results.suggestions.length).toBeGreaterThan(0);
    expect(results.suggestions.some(s => s.toLowerCase().includes('image'))).toBe(true);
  });

  it('should rank exact name matches highest', () => {
    const results = searchTools({ query: 'EMI Calculator' });
    expect(results.results[0].tool.name).toBe('EMI Calculator');
    expect(results.results[0].score).toBeGreaterThan(500);
  });

  it('should get trending tools', () => {
    const trending = getTrendingTools(5);
    expect(trending.length).toBeLessThanOrEqual(5);
    expect(trending.every(t => t.tags.includes('Popular'))).toBe(true);
  });

  it('should get recent tools', () => {
    const recent = getRecentTools(5);
    expect(recent.length).toBeLessThanOrEqual(5);
  });

  it('should get tools by category', () => {
    const pdfTools = getToolsByCategory('pdf');
    expect(pdfTools.length).toBeGreaterThan(0);
    expect(pdfTools.every(t => t.category === 'pdf')).toBe(true);
  });

  it('should get all categories', () => {
    const categories = getAllCategories();
    expect(categories.length).toBe(11);
    expect(categories.map(c => c.id).sort()).toEqual([
      'ai', 'audio', 'business', 'career', 'developer',
      'education', 'finance', 'images', 'pdf', 'utilities', 'video'
    ]);
  });

  it('should include highlights in results', () => {
    const results = searchTools({ query: 'compress' });
    expect(results.results[0].highlight).toBeDefined();
  });

  it('should include matched fields', () => {
    const results = searchTools({ query: 'pdf' });
    expect(results.results[0].matchedFields.length).toBeGreaterThan(0);
  });
});