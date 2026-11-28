import type {
  WorkerMessage,
  WorkerExecutionRequest,
  WorkerProgressPayload,
  WorkerResultPayload,
} from './worker-base';
import { PDFEngineWorker } from './pdf-engine';
import { ImageEngineWorker } from './image-engine';

export interface WorkerManager {
  executeTool(
    toolId: string,
    options: {
      inputs: Record<string, unknown>;
      files: File[];
      settings: Record<string, unknown>;
      onProgress?: (progress: WorkerProgressPayload) => void;
    }
  ): Promise<WorkerResultPayload>;
  getWorker(engineId: string): Promise<any>;
  terminateAll(): Promise<void>;
}

class WorkerManagerImpl implements WorkerManager {
  private workers = new Map<string, any>();
  private initializing = new Map<string, Promise<any>>();

  async getWorker(engineId: string): Promise<any> {
    if (this.workers.has(engineId)) {
      const worker = this.workers.get(engineId);
      if (worker.isReady()) return worker;
    }

    if (this.initializing.has(engineId)) {
      return this.initializing.get(engineId)!;
    }

    let worker: any;

    switch (engineId) {
      case 'pdf-engine':
        worker = new PDFEngineWorker();
        break;
      case 'image-engine':
        worker = new ImageEngineWorker();
        break;
      default:
        throw new Error(`Unknown engine: ${engineId}`);
    }

    const initPromise = worker.init().then(() => worker);
    this.initializing.set(engineId, initPromise);

    try {
      const readyWorker = await initPromise;
      this.workers.set(engineId, readyWorker);
      this.initializing.delete(engineId);
      return readyWorker;
    } catch (error) {
      this.initializing.delete(engineId);
      throw error;
    }
  }

  async executeTool(
    toolId: string,
    options: {
      inputs: Record<string, unknown>;
      files: File[];
      settings: Record<string, unknown>;
      onProgress?: (progress: WorkerProgressPayload) => void;
    }
  ): Promise<WorkerResultPayload> {
    const { inputs, files, settings, onProgress } = options;

    let engineId: string;

    if (toolId.startsWith('pdf-')) {
      engineId = 'pdf-engine';
    } else if (toolId.startsWith('image-') || toolId.startsWith('webp-') || toolId.startsWith('heic-') || toolId === 'passport-photo' || toolId === 'bg-remover') {
      engineId = 'image-engine';
    } else {
      throw new Error(`No worker engine for tool: ${toolId}`);
    }

    const worker = await this.getWorker(engineId);

    return worker.execute(toolId, inputs, files, settings, onProgress);
  }

  async terminateAll(): Promise<void> {
    for (const [, worker] of this.workers) {
      await worker.terminate();
    }
    this.workers.clear();
    this.initializing.clear();
  }
}

export const workerManager = new WorkerManagerImpl();