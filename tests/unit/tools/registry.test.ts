import { describe, it, expect } from 'vitest';
import { ALL_TOOLS, CATEGORIES, getToolById, getToolsByCategory, getCategoryById, searchTools } from '@tools/registry';

describe('Tool Registry', () => {
  it('should have 30 tools total', () => {
    expect(ALL_TOOLS.length).toBe(30);
  });

  it('should have all categories defined', () => {
    expect(CATEGORIES.length).toBe(11);
  });

  it('should find tool by id', () => {
    const tool = getToolById('pdf-compressor');
    expect(tool).toBeDefined();
    expect(tool?.id).toBe('pdf-compressor');
    expect(tool?.name).toBe('PDF Compressor');
  });

  it('should return undefined for unknown tool', () => {
    const tool = getToolById('non-existent-tool');
    expect(tool).toBeUndefined();
  });

  it('should filter tools by category', () => {
    const pdfTools = getToolsByCategory('pdf');
    expect(pdfTools.length).toBe(7);
    expect(pdfTools.every(t => t.category === 'pdf')).toBe(true);
  });

  it('should get category info', () => {
    const cat = getCategoryById('pdf');
    expect(cat).toBeDefined();
    expect(cat?.id).toBe('pdf');
    expect(cat?.name).toBe('PDF & Documents');
    expect(cat?.toolCount).toBe(7);
  });

  it('should search tools by name', () => {
    const results = searchTools({ query: 'compress' });
    expect(results.results.length).toBeGreaterThan(0);
    expect(results.results.some(r => r.tool.name.toLowerCase().includes('compress'))).toBe(true);
  });

  it('should search tools by description', () => {
    const results = searchTools({ query: 'reduce pdf file size' });
    expect(results.results.length).toBeGreaterThan(0);
  });

  it('should search tools by tag', () => {
    const results = searchTools({ query: 'Popular' });
    expect(results.results.length).toBeGreaterThan(0);
    expect(results.results.every(r => r.tool.tags.includes('Popular'))).toBe(true);
  });

  it('should filter by category in search', () => {
    const results = searchTools({ query: 'compress', category: 'pdf' });
    expect(results.results.every(r => r.tool.category === 'pdf')).toBe(true);
  });

  it('should return all tools for empty query', () => {
    const results = searchTools({ query: '' });
    expect(results.total).toBe(ALL_TOOLS.length);
  });

  it('should generate suggestions', () => {
    const results = searchTools({ query: 'pdf' });
    expect(results.suggestions.length).toBeGreaterThan(0);
    expect(results.suggestions.some(s => s.toLowerCase().includes('pdf'))).toBe(true);
  });

  it('should have required fields for all tools', () => {
    ALL_TOOLS.forEach(tool => {
      expect(tool.id).toBeTruthy();
      expect(tool.name).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(tool.category).toBeTruthy();
      expect(tool.version).toBeTruthy();
      expect(tool.status).toMatch(/^(stable|beta|alpha|deprecated)$/);
      expect(Array.isArray(tool.tags)).toBe(true);
      expect(Array.isArray(tool.inputs)).toBe(true);
      expect(Array.isArray(tool.outputs)).toBe(true);
      expect(tool.engine).toBeTruthy();
      expect(typeof tool.estimatedDuration).toBe('number');
    });
  });

  it('should have valid input schemas', () => {
    ALL_TOOLS.forEach(tool => {
      tool.inputs.forEach(input => {
        expect(input.type).toMatch(/^(file|text|number|select|boolean|color|date|datetime-local)$/);
        expect(input.label).toBeTruthy();
        expect(typeof input.required).toBe('boolean');
      });
    });
  });

  it('should have valid output schemas', () => {
    ALL_TOOLS.forEach(tool => {
      tool.outputs.forEach(output => {
        expect(output.type).toMatch(/^(file|text|json|blob|download)$/);
        expect(output.label).toBeTruthy();
      });
    });
  });
});