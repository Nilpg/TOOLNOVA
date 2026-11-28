export interface WorkerMessage<T = unknown> {
  type: 'init' | 'execute' | 'progress' | 'result' | 'error' | 'terminate' | 'ready';
  id: string;
  payload?: T;
  error?: string;
}

export interface WorkerExecutionRequest {
  toolId: string;
  engineId: string;
  inputs: Record<string, unknown>;
  files: FileData[];
  settings: Record<string, unknown>;
}

export interface FileData {
  name: string;
  type: string;
  size: number;
  data: ArrayBuffer;
}

export interface WorkerProgressPayload {
  stage: string;
  progress: number;
  message?: string;
  details?: Record<string, unknown>;
}

export interface WorkerResultPayload {
  success: boolean;
  outputs: WorkerOutput[];
  error?: string;
  warnings?: string[];
  metadata?: Record<string, unknown>;
}

export interface WorkerOutput {
  id: string;
  type: 'file' | 'text' | 'json' | 'blob';
  label: string;
  data: ArrayBuffer | string | object;
  filename?: string;
  mimeType?: string;
  size?: number;
}

export abstract class BaseWorker {
  protected worker: Worker | null = null;
  protected pendingRequests = new Map<string, {
    resolve: (value: WorkerResultPayload) => void;
    reject: (error: Error) => void;
    onProgress?: (progress: WorkerProgressPayload) => void;
  }>();
  protected messageId = 0;
  protected initialized = false;

  abstract getWorkerUrl(): string;
  abstract getEngineId(): string;

  async init(): Promise<void> {
    if (this.initialized) return;

    return new Promise((resolve, reject) => {
      try {
        this.worker = new Worker(this.getWorkerUrl(), { type: 'module' });

        this.worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
          this.handleMessage(event.data);
        };

        this.worker.onerror = (error) => {
          console.error('Worker error:', error);
          this.rejectAll(new Error(`Worker error: ${error.message}`));
        };

        this.worker.postMessage({
          type: 'init',
          id: this.nextId(),
          payload: { engineId: this.getEngineId() },
        } as WorkerMessage);

        setTimeout(() => {
          if (!this.initialized) {
            this.rejectAll(new Error('Worker initialization timeout'));
            reject(new Error('Worker initialization timeout'));
          }
        }, 30000);

        const checkReady = () => {
          if (this.initialized) {
            resolve();
          } else {
            setTimeout(checkReady, 100);
          }
        };
        checkReady();
      } catch (error) {
        reject(error);
      }
    });
  }

  protected handleMessage(message: WorkerMessage): void {
    switch (message.type) {
      case 'ready':
        this.initialized = true;
        break;

      case 'progress': {
        const request = this.pendingRequests.get(message.id);
        if (request?.onProgress && message.payload) {
          request.onProgress(message.payload as WorkerProgressPayload);
        }
        break;
      }

      case 'result': {
        const request = this.pendingRequests.get(message.id);
        if (request) {
          this.pendingRequests.delete(message.id);
          if (message.payload && (message.payload as WorkerResultPayload).success) {
            request.resolve(message.payload as WorkerResultPayload);
          } else {
            request.reject(new Error(message.error || 'Worker execution failed'));
          }
        }
        break;
      }

      case 'error': {
        const request = this.pendingRequests.get(message.id);
        if (request) {
          this.pendingRequests.delete(message.id);
          request.reject(new Error(message.error || 'Unknown worker error'));
        }
        break;
      }
    }
  }

  async execute(
    toolId: string,
    inputs: Record<string, unknown>,
    files: File[],
    settings: Record<string, unknown>,
    onProgress?: (progress: WorkerProgressPayload) => void
  ): Promise<WorkerResultPayload> {
    if (!this.initialized) {
      await this.init();
    }

    const id = this.nextId();
    const fileData: FileData[] = await Promise.all(
      files.map(async (file) => ({
        name: file.name,
        type: file.type,
        size: file.size,
        data: await file.arrayBuffer(),
      }))
    );

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject, onProgress });

      this.worker!.postMessage({
        type: 'execute',
        id,
        payload: {
          toolId,
          engineId: this.getEngineId(),
          inputs,
          files: fileData,
          settings,
        } as WorkerExecutionRequest,
      } as WorkerMessage);

      setTimeout(() => {
        const request = this.pendingRequests.get(id);
        if (request) {
          this.pendingRequests.delete(id);
          reject(new Error('Worker execution timeout (5 min)'));
        }
      }, 5 * 60 * 1000);
    });
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      this.worker.postMessage({ type: 'terminate', id: this.nextId() } as WorkerMessage);
      this.worker.terminate();
      this.worker = null;
      this.initialized = false;
      this.rejectAll(new Error('Worker terminated'));
    }
  }

  isReady(): boolean {
    return this.initialized && this.worker !== null;
  }

  protected nextId(): string {
    return `${this.getEngineId()}-${Date.now()}-${++this.messageId}`;
  }

  protected rejectAll(error: Error): void {
    for (const [, request] of this.pendingRequests) {
      request.reject(error);
    }
    this.pendingRequests.clear();
  }
}