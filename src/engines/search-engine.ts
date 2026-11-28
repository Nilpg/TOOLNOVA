import type { ToolManifest, ToolCategory } from '@tools/types';
import { ALL_TOOLS, CATEGORIES, getCategoryById } from '@tools/registry';

export interface SearchResult {
  tool: ToolManifest;
  score: number;
  matchedFields: string[];
  highlight: {
    name?: string;
    description?: string;
    tags?: string[];
  };
}

export interface SearchOptions {
  query: string;
  category?: ToolCategory;
  tags?: string[];
  status?: ('stable' | 'beta' | 'alpha' | 'deprecated')[];
  limit?: number;
  offset?: number;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  took: number;
  query: string;
  suggestions: string[];
}

class SearchEngine {
  private index: Map<string, Set<number>> = new Map();
  private toolIndex: ToolManifest[] = [];
  private initialized = false;

  initialize(tools: ToolManifest[] = ALL_TOOLS): void {
    this.toolIndex = tools;
    this.index.clear();

    tools.forEach((tool, idx) => {
      const searchableText = [
        tool.id,
        tool.name,
        tool.description,
        tool.category,
        tool.subcategory || '',
        ...tool.tags,
      ].join(' ').toLowerCase();

      const words = this.tokenize(searchableText);

      words.forEach(word => {
        if (!this.index.has(word)) {
          this.index.set(word, new Set());
        }
        this.index.get(word)!.add(idx);
      });

      // Also index n-grams for partial matching
      const nameWords = this.tokenize(tool.name.toLowerCase());
      nameWords.forEach(word => {
        for (let i = 2; i <= word.length; i++) {
          const ngram = word.substring(0, i);
          if (!this.index.has(ngram)) {
            this.index.set(ngram, new Set());
          }
          this.index.get(ngram)!.add(idx);
        }
      });
    });

    this.initialized = true;
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .split(/[\s\-\_\.\,\:\;\(\)\[\]\{\}\/\@\#\$\%\^\&\*\+\=\|\~\`\<\>\?]+/)
      .filter(w => w.length > 1);
  }

  private calculateScore(tool: ToolManifest, query: string, queryTokens: string[]): { score: number; matchedFields: string[]; highlight: SearchResult['highlight'] } {
    let score = 0;
    const matchedFields: string[] = [];
    const highlight: SearchResult['highlight'] = {};

    const nameLower = tool.name.toLowerCase();
    const descLower = tool.description.toLowerCase();
    const tagsLower = tool.tags.map(t => t.toLowerCase());

    // Exact name match
    if (nameLower === query.toLowerCase()) {
      score += 1000;
      matchedFields.push('name');
      highlight.name = tool.name;
    }

    // Name starts with query
    if (nameLower.startsWith(query.toLowerCase())) {
      score += 500;
      matchedFields.push('name');
    }

    // Name contains query
    if (nameLower.includes(query.toLowerCase())) {
      score += 200;
      matchedFields.push('name');
      highlight.name = this.highlightMatch(tool.name, query);
    }

    // Description contains query
    if (descLower.includes(query.toLowerCase())) {
      score += 100;
      matchedFields.push('description');
      highlight.description = this.highlightMatch(tool.description, query);
    }

    // Tag matches
    const tagMatches = tagsLower.filter(tag => tag.includes(query.toLowerCase()));
    if (tagMatches.length > 0) {
      score += 150 * tagMatches.length;
      matchedFields.push('tags');
      highlight.tags = tagMatches;
    }

    // Token-based scoring
    queryTokens.forEach(token => {
      if (nameLower.includes(token)) score += 50;
      if (descLower.includes(token)) score += 20;
      tagsLower.forEach(tag => {
        if (tag.includes(token)) score += 30;
      });
    });

    // Category match
    if (tool.category.toLowerCase().includes(query.toLowerCase())) {
      score += 80;
      matchedFields.push('category');
    }

    // Fuzzy matching for typos (simple edit distance)
    if (score === 0) {
      const fuzzyScore = this.fuzzyMatch(nameLower, query.toLowerCase());
      if (fuzzyScore > 0.7) {
        score = Math.round(fuzzyScore * 100);
        matchedFields.push('fuzzy');
      }
    }

    // Boost popular/stable tools
    if (tool.tags.includes('Popular')) score *= 1.2;
    if (tool.status === 'stable') score *= 1.1;

    return { score: Math.round(score), matchedFields, highlight };
  }

  private highlightMatch(text: string, query: string): string {
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  private fuzzyMatch(str1: string, str2: string): number {
    if (str1 === str2) return 1;
    if (str1.length === 0 || str2.length === 0) return 0;

    const matrix: number[][] = [];
    for (let i = 0; i <= str1.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= str2.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str1.length; i++) {
      for (let j = 1; j <= str2.length; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }

    const maxLen = Math.max(str1.length, str2.length);
    return 1 - matrix[str1.length][str2.length] / maxLen;
  }

  private generateSuggestions(query: string): string[] {
    if (!query || query.length < 2) return [];

    const suggestions = new Set<string>();
    const queryLower = query.toLowerCase();

    this.toolIndex.forEach(tool => {
      if (tool.name.toLowerCase().startsWith(queryLower)) {
        suggestions.add(tool.name);
      }
      tool.tags.forEach(tag => {
        if (tag.toLowerCase().startsWith(queryLower)) {
          suggestions.add(tag);
        }
      });
    });

    return Array.from(suggestions).slice(0, 8);
  }

  search(options: SearchOptions): SearchResponse {
    const startTime = performance.now();

    if (!this.initialized) {
      this.initialize();
    }

    const { query, category, tags, status, limit = 20, offset = 0 } = options;
    const queryLower = query.toLowerCase().trim();
    const queryTokens = this.tokenize(queryLower);

    let candidateIndices: Set<number>;

    if (queryTokens.length === 0) {
      candidateIndices = new Set(this.toolIndex.map((_, i) => i));
    } else {
      candidateIndices = new Set();
      queryTokens.forEach(token => {
        const indices = this.index.get(token);
        if (indices) {
          indices.forEach(idx => candidateIndices.add(idx));
        }
      });
    }

    let results: SearchResult[] = [];

    candidateIndices.forEach(idx => {
      const tool = this.toolIndex[idx];

      if (category && tool.category !== category) return;
      if (tags && tags.length > 0 && !tags.some(t => tool.tags.includes(t))) return;
      if (status && status.length > 0 && !status.includes(tool.status)) return;

      const { score, matchedFields, highlight } = this.calculateScore(tool, queryLower, queryTokens);

      if (score > 0 || queryTokens.length === 0) {
        results.push({ tool, score, matchedFields, highlight });
      }
    });

    // Sort by score descending
    results.sort((a, b) => b.score - a.score);

    const total = results.length;
    const paginated = results.slice(offset, offset + limit);
    const took = performance.now() - startTime;

    return {
      results: paginated,
      total,
      took: Math.round(took * 100) / 100,
      query,
      suggestions: this.generateSuggestions(queryLower),
    };
  }

  getTrending(limit = 10): ToolManifest[] {
    return this.toolIndex
      .filter(t => t.tags.includes('Popular'))
      .sort((a, b) => {
        const aPopular = a.tags.includes('Popular') ? 1 : 0;
        const bPopular = b.tags.includes('Popular') ? 1 : 0;
        return bPopular - aPopular;
      })
      .slice(0, limit);
  }

  getRecent(limit = 10): ToolManifest[] {
    return this.toolIndex
      .sort((a, b) => b.version.localeCompare(a.version))
      .slice(0, limit);
  }

  getByCategory(category: ToolCategory): ToolManifest[] {
    return this.toolIndex.filter(t => t.category === category);
  }
}

export const searchEngine = new SearchEngine();
searchEngine.initialize();

export function searchTools(options: SearchOptions): SearchResponse {
  return searchEngine.search(options);
}

export function getTrendingTools(limit = 10): ToolManifest[] {
  return searchEngine.getTrending(limit);
}

export function getRecentTools(limit = 10): ToolManifest[] {
  return searchEngine.getRecent(limit);
}

export function getToolsByCategory(category: ToolCategory): ToolManifest[] {
  return searchEngine.getByCategory(category);
}

export function getCategoryInfo(category: ToolCategory) {
  return getCategoryById(category);
}

export function getAllCategories() {
  return CATEGORIES;
}