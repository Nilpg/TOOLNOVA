export type ToolCategory =
  | 'pdf'
  | 'images'
  | 'video'
  | 'audio'
  | 'ai'
  | 'business'
  | 'career'
  | 'education'
  | 'finance'
  | 'developer'
  | 'utilities';

export type ToolStatus = 'stable' | 'beta' | 'alpha' | 'deprecated';

export interface ToolInputSchema {
  type: 'file' | 'text' | 'number' | 'select' | 'boolean' | 'color' | 'date';
  label: string;
  description?: string;
  required: boolean;
  accept?: string;           // For file inputs: MIME types or extensions
  maxSize?: number;          // Max file size in bytes
  multiple?: boolean;        // Allow multiple files
  options?: { value: string; label: string }[]; // For select
  min?: number;              // For number inputs
  max?: number;
  step?: number;
  placeholder?: string;
  defaultValue?: unknown;
  validation?: {
    pattern?: string;
    message?: string;
    custom?: (value: unknown) => string | null;
  };
}

export interface ToolOutputSchema {
  type: 'file' | 'text' | 'json' | 'blob' | 'download';
  label: string;
  description?: string;
  filename?: string;         // Template for download filename
  mimeType?: string;
}

export interface ToolManifest {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  subcategory?: string;
  version: string;
  status: ToolStatus;
  tags: string[];
  icon?: string;
  inputs: ToolInputSchema[];
  outputs: ToolOutputSchema[];
  settings?: ToolInputSchema[];
  engine: string;            // Engine identifier (e.g., 'pdf-lib', 'canvas', 'wasm-ffmpeg')
  worker?: string;           // Worker entry point (optional)
  estimatedDuration?: number; // Rough estimate in ms
  limitations?: string[];
  privacyNote?: string;
}

export interface ToolExecutionContext {
  toolId: string;
  inputs: Record<string, unknown>;
  files: File[];
  settings: Record<string, unknown>;
  abortSignal: AbortSignal;
  onProgress: (progress: ToolProgress) => void;
  onLog: (message: string, level: 'info' | 'warn' | 'error') => void;
}

export interface ToolProgress {
  stage: string;
  progress: number;          // 0-100
  message?: string;
  details?: Record<string, unknown>;
}

export interface ToolResult {
  success: boolean;
  outputs: ToolOutput[];
  error?: string;
  warnings?: string[];
  metadata?: Record<string, unknown>;
}

export interface ToolOutput {
  id: string;
  type: 'file' | 'text' | 'json' | 'blob';
  label: string;
  data: Blob | string | object;
  filename?: string;
  mimeType?: string;
  size?: number;
  previewUrl?: string;
}

export interface ToolEngine {
  id: string;
  name: string;
  version: string;
  init(): Promise<void>;
  execute(context: ToolExecutionContext): Promise<ToolResult>;
  terminate(): Promise<void>;
  isReady(): boolean;
}

export interface CategoryManifest {
  id: ToolCategory;
  name: string;
  description: string;
  icon: string;
  subcategories?: { id: string; name: string; description: string }[];
  toolCount: number;
}