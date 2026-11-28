import type { ToolManifest, ToolExecutionContext, ToolResult } from '@tools/types';
import { createMathToolExecutor } from './math-tools';
import { createNativeToolExecutor } from './native-tools';
import { workerManager } from '@engines/worker-manager';

const MATH_TOOLS = new Set([
  'emi-calculator',
  'gst-calculator',
  'sip-calculator',
  'position-size',
  'timezone-converter',
]);

const NATIVE_TOOLS = new Set([
  'json-formatter',
  'base64-encoder',
  'url-encoder',
  'jwt-decoder',
  'regex-tester',
]);

const WORKER_TOOLS = new Set([
  'pdf-compressor',
  'pdf-merge',
  'pdf-split',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'pdf-text-extractor',
  'pdf-organizer',
  'image-compressor',
  'image-resizer',
  'image-converter',
  'bg-remover',
  'webp-converter',
  'heic-to-jpg',
  'passport-photo',
  'video-compressor',
  'video-to-mp3',
  'audio-converter',
  'gif-maker',
  'qr-generator',
  'invoice-generator',
  'resume-builder',
  'cover-letter',
]);

export async function executeTool(
  toolId: string,
  context: ToolExecutionContext
): Promise<ToolResult> {
  if (MATH_TOOLS.has(toolId)) {
    const executor = createMathToolExecutor(toolId);
    return executor(context);
  }

  if (NATIVE_TOOLS.has(toolId)) {
    const executor = createNativeToolExecutor(toolId);
    return executor(context);
  }

  if (WORKER_TOOLS.has(toolId)) {
    return workerManager.executeTool(toolId, {
      inputs: context.inputs,
      files: context.files,
      settings: context.settings,
      onProgress: context.onProgress,
    });
  }

  return { success: false, outputs: [], error: `No executor for tool: ${toolId}` };
}

export function getToolEngineType(toolId: string): 'math' | 'native' | 'worker' | 'unknown' {
  if (MATH_TOOLS.has(toolId)) return 'math';
  if (NATIVE_TOOLS.has(toolId)) return 'native';
  if (WORKER_TOOLS.has(toolId)) return 'worker';
  return 'unknown';
}