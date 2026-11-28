import { BaseWorker } from './worker-base';
import type {
  WorkerMessage,
  WorkerExecutionRequest,
  WorkerProgressPayload,
  WorkerResultPayload,
  WorkerOutput,
} from './worker-base';

class ImageEngineWorker extends BaseWorker {
  getWorkerUrl(): string {
    return new URL('./image-engine.worker.ts', import.meta.url).href;
  }

  getEngineId(): string {
    return 'image-engine';
  }

  protected async handleInit(): Promise<void> {
    this.postMessage({ type: 'ready', id: 'init' } as WorkerMessage);
  }

  protected async handleExecute(
    id: string,
    request: WorkerExecutionRequest
  ): Promise<void> {
    const { toolId, inputs, files, settings } = request;

    try {
      let result: WorkerResultPayload;

      switch (toolId) {
        case 'image-compressor':
          result = await this.compressImages(id, files, inputs, settings);
          break;
        case 'image-resizer':
          result = await this.resizeImages(id, files, inputs, settings);
          break;
        case 'image-converter':
          result = await this.convertImages(id, files, inputs, settings);
          break;
        case 'webp-converter':
          result = await this.webpConvert(id, files, inputs, settings);
          break;
        case 'heic-to-jpg':
          result = await this.heicToJpg(id, files, inputs, settings);
          break;
        case 'passport-photo':
          result = await this.makePassportPhoto(id, files[0], inputs, settings);
          break;
        default:
          throw new Error(`Unknown image tool: ${toolId}`);
      }

      this.postMessage({ type: 'result', id, payload: result } as WorkerMessage);
    } catch (error) {
      this.postMessage({
        type: 'error',
        id,
        error: error instanceof Error ? error.message : String(error),
      } as WorkerMessage);
    }
  }

  protected handleMessage(message: WorkerMessage): void {
    switch (message.type) {
      case 'init':
        this.handleInit();
        break;
      case 'execute':
        this.handleExecute(message.id, message.payload as WorkerExecutionRequest);
        break;
      case 'terminate':
        this.terminate();
        break;
    }
  }

  private reportProgress(id: string, progress: WorkerProgressPayload): void {
    this.postMessage({ type: 'progress', id, payload: progress } as WorkerMessage);
  }

  private async loadImage(data: ArrayBuffer, mimeType: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const blob = new Blob([data], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };
      img.src = url;
    });
  }

  private async imageToBlob(
    canvas: HTMLCanvasElement,
    mimeType: string,
    quality: number
  ): Promise<Blob> {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), mimeType, quality);
    });
  }

  private getMimeType(format: string): string {
    const map: Record<string, string> = {
      jpeg: 'image/jpeg',
      jpg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      avif: 'image/avif',
      bmp: 'image/bmp',
      tiff: 'image/tiff',
    };
    return map[format] || 'image/png';
  }

  private getFileExtension(format: string): string {
    const map: Record<string, string> = {
      jpeg: 'jpg',
      jpg: 'jpg',
      png: 'png',
      webp: 'webp',
      avif: 'avif',
      bmp: 'bmp',
      tiff: 'tiff',
    };
    return map[format] || 'png';
  }

  private async compressImages(
    id: string,
    files: any[],
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const outputFormat = inputs.outputFormat as string || 'webp';
    const quality = (inputs.quality as number || 80) / 100;
    const shouldResize = inputs.resizeIfLarger === true;
    const maxWidth = inputs.maxWidth as number || 1920;
    const maxHeight = inputs.maxHeight as number || 1920;
    const stripMetadata = settings.stripMetadata !== false;
    const progressive = settings.progressiveJpeg === true;

    this.reportProgress(id, { stage: 'loading', progress: 5, message: `Processing ${files.length} images...` });

    const outputs: WorkerOutput[] = [];
    const mimeType = this.getMimeType(outputFormat);
    const ext = this.getFileExtension(outputFormat);

    for (let i = 0; i < files.length; i++) {
      this.reportProgress(id, {
        stage: 'compressing',
        progress: 5 + (i / files.length) * 90,
        message: `Compressing ${files[i].name}...`,
      });

      const img = await this.loadImage(files[i].data, files[i].type);
      let { width, height } = img;

      if (shouldResize && (width > maxWidth || height > maxHeight)) {
        const scale = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;

      if (stripMetadata) {
        ctx.drawImage(img, 0, 0, width, height);
      } else {
        ctx.drawImage(img, 0, 0, width, height);
      }

      let blob: Blob;
      if (outputFormat === 'original') {
        blob = new Blob([new Uint8Array(files[i].data)], { type: files[i].type });
      } else if (outputFormat === 'jpeg' || outputFormat === 'jpg') {
        blob = await this.imageToBlob(canvas, 'image/jpeg', quality);
      } else if (outputFormat === 'webp') {
        blob = await this.imageToBlob(canvas, 'image/webp', quality);
      } else if (outputFormat === 'avif') {
        blob = await this.imageToBlob(canvas, 'image/avif', quality);
      } else {
        blob = await this.imageToBlob(canvas, 'image/png', 1.0);
      }

      const arrayBuffer = await blob.arrayBuffer();
      outputs.push({
        id: `img-${i}`,
        type: 'file',
        label: files[i].name,
        data: arrayBuffer,
        filename: `${files[i].name.replace(/\.[^.]+$/, '')}-compressed.${ext}`,
        mimeType,
        size: arrayBuffer.byteLength,
      });
    }

    const zipData = outputs.length > 1
      ? await this.createZip(outputs)
      : outputs[0].data as ArrayBuffer;

    return {
      success: true,
      outputs: outputs.length > 1 ? [{
        id: 'zip',
        type: 'file',
        label: 'Compressed Images (ZIP)',
        data: zipData,
        filename: `compressed-images-${new Date().toISOString().split('T')[0]}.zip`,
        mimeType: 'application/zip',
        size: zipData.byteLength,
      }] : outputs,
      metadata: { imageCount: files.length, totalSize: zipData.byteLength },
    };
  }

  private async resizeImages(
    id: string,
    files: any[],
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const mode = inputs.resizeMode as string || 'dimensions';
    const targetWidth = inputs.width as number || 1920;
    const targetHeight = inputs.height as number || 1080;
    const percentage = inputs.percentage as number || 50;
    const targetSizeKB = inputs.targetSize as number || 500;
    const maintainAspect = inputs.maintainAspectRatio !== false;
    const noUpscale = inputs.noUpscale !== false;
    const interpolation = settings.interpolation as string || 'lanczos';

    this.reportProgress(id, { stage: 'loading', progress: 5, message: `Resizing ${files.length} images...` });

    const outputs: WorkerOutput[] = [];

    for (let i = 0; i < files.length; i++) {
      this.reportProgress(id, {
        stage: 'resizing',
        progress: 5 + (i / files.length) * 90,
        message: `Resizing ${files[i].name}...`,
      });

      const img = await this.loadImage(files[i].data, files[i].type);
      let width = img.width;
      let height = img.height;

      if (mode === 'dimensions') {
        width = targetWidth;
        height = targetHeight;
      } else if (mode === 'percentage') {
        const scale = percentage / 100;
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      } else if (mode === 'max-dimension') {
        const scale = Math.min(targetWidth / width, targetHeight / height);
        if (noUpscale && scale >= 1) {
          // Don't upscale
        } else {
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
      } else if (mode === 'target-size') {
        // Binary search for quality to hit target size
        let low = 0.1, high = 1.0, bestQuality = 0.8;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        for (let attempt = 0; attempt < 10; attempt++) {
          const mid = (low + high) / 2;
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          const blob = await this.imageToBlob(canvas, 'image/jpeg', mid);
          if (blob.size <= targetSizeKB * 1024) {
            bestQuality = mid;
            low = mid;
          } else {
            high = mid;
          }
        }
        const finalBlob = await this.imageToBlob(canvas, 'image/jpeg', bestQuality);
        const arrayBuffer = await finalBlob.arrayBuffer();
        outputs.push({
          id: `img-${i}`,
          type: 'file',
          label: files[i].name,
          data: arrayBuffer,
          filename: `${files[i].name.replace(/\.[^.]+$/, '')}-resized.jpg`,
          mimeType: 'image/jpeg',
          size: arrayBuffer.byteLength,
        });
        continue;
      }

      if (maintainAspect) {
        const aspect = img.width / img.height;
        if (width / height > aspect) {
          width = Math.round(height * aspect);
        } else {
          height = Math.round(width / aspect);
        }
      }

      if (noUpscale && width >= img.width && height >= img.height) {
        width = img.width;
        height = img.height;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;

      // Set interpolation quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = interpolation === 'nearest' ? 'low' : 'high';

      ctx.drawImage(img, 0, 0, width, height);

      const mimeType = files[i].type.startsWith('image/png') ? 'image/png' : 'image/jpeg';
      const ext = mimeType === 'image/png' ? 'png' : 'jpg';
      const quality = mimeType === 'image/png' ? 1.0 : 0.9;

      const blob = await this.imageToBlob(canvas, mimeType, quality);
      const arrayBuffer = await blob.arrayBuffer();

      outputs.push({
        id: `img-${i}`,
        type: 'file',
        label: files[i].name,
        data: arrayBuffer,
        filename: `${files[i].name.replace(/\.[^.]+$/, '')}-resized.${ext}`,
        mimeType,
        size: arrayBuffer.byteLength,
      });
    }

    const zipData = outputs.length > 1
      ? await this.createZip(outputs)
      : outputs[0].data as ArrayBuffer;

    return {
      success: true,
      outputs: outputs.length > 1 ? [{
        id: 'zip',
        type: 'file',
        label: 'Resized Images (ZIP)',
        data: zipData,
        filename: `resized-images-${new Date().toISOString().split('T')[0]}.zip`,
        mimeType: 'application/zip',
        size: zipData.byteLength,
      }] : outputs,
      metadata: { imageCount: files.length },
    };
  }

  private async convertImages(
    id: string,
    files: any[],
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const outputFormat = inputs.outputFormat as string || 'webp';
    const quality = (inputs.quality as number || 85) / 100;
    const stripMetadata = settings.stripMetadata !== false;
    const transparencyToWhite = settings.transparencyToWhite === true;

    this.reportProgress(id, { stage: 'loading', progress: 5, message: `Converting ${files.length} images...` });

    const outputs: WorkerOutput[] = [];
    const mimeType = this.getMimeType(outputFormat);
    const ext = this.getFileExtension(outputFormat);

    for (let i = 0; i < files.length; i++) {
      this.reportProgress(id, {
        stage: 'converting',
        progress: 5 + (i / files.length) * 90,
        message: `Converting ${files[i].name}...`,
      });

      const img = await this.loadImage(files[i].data, files[i].type);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;

      if (transparencyToWhite && (outputFormat === 'jpeg' || outputFormat === 'jpg')) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(img, 0, 0);

      let blob: Blob;
      if (outputFormat === 'jpeg' || outputFormat === 'jpg') {
        blob = await this.imageToBlob(canvas, 'image/jpeg', quality);
      } else if (outputFormat === 'webp') {
        blob = await this.imageToBlob(canvas, 'image/webp', quality);
      } else if (outputFormat === 'avif') {
        blob = await this.imageToBlob(canvas, 'image/avif', quality);
      } else {
        blob = await this.imageToBlob(canvas, 'image/png', 1.0);
      }

      const arrayBuffer = await blob.arrayBuffer();
      outputs.push({
        id: `img-${i}`,
        type: 'file',
        label: files[i].name,
        data: arrayBuffer,
        filename: `${files[i].name.replace(/\.[^.]+$/, '')}.${ext}`,
        mimeType,
        size: arrayBuffer.byteLength,
      });
    }

    const zipData = outputs.length > 1
      ? await this.createZip(outputs)
      : outputs[0].data as ArrayBuffer;

    return {
      success: true,
      outputs: outputs.length > 1 ? [{
        id: 'zip',
        type: 'file',
        label: 'Converted Images (ZIP)',
        data: zipData,
        filename: `converted-images-${new Date().toISOString().split('T')[0]}.zip`,
        mimeType: 'application/zip',
        size: zipData.byteLength,
      }] : outputs,
      metadata: { imageCount: files.length },
    };
  }

  private async webpConvert(
    id: string,
    files: any[],
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const direction = inputs.direction as string || 'to-webp';
    const outputFormat = inputs.outputFormat as string || 'png';
    const quality = (inputs.quality as number || 85) / 100;
    const lossless = inputs.losslessWebP === true;

    this.reportProgress(id, { stage: 'loading', progress: 5, message: `Processing ${files.length} images...` });

    const outputs: WorkerOutput[] = [];

    for (let i = 0; i < files.length; i++) {
      this.reportProgress(id, {
        stage: 'converting',
        progress: 5 + (i / files.length) * 90,
        message: `Converting ${files[i].name}...`,
      });

      const img = await this.loadImage(files[i].data, files[i].type);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      let blob: Blob;
      let mimeType: string;
      let ext: string;

      if (direction === 'to-webp') {
        mimeType = 'image/webp';
        ext = 'webp';
        if (lossless) {
          blob = await this.imageToBlob(canvas, 'image/webp', 1.0);
        } else {
          blob = await this.imageToBlob(canvas, 'image/webp', quality);
        }
      } else {
        mimeType = this.getMimeType(outputFormat);
        ext = this.getFileExtension(outputFormat);
        blob = await this.imageToBlob(canvas, mimeType, outputFormat === 'png' ? 1.0 : quality);
      }

      const arrayBuffer = await blob.arrayBuffer();
      outputs.push({
        id: `img-${i}`,
        type: 'file',
        label: files[i].name,
        data: arrayBuffer,
        filename: `${files[i].name.replace(/\.[^.]+$/, '')}.${ext}`,
        mimeType,
        size: arrayBuffer.byteLength,
      });
    }

    const zipData = outputs.length > 1
      ? await this.createZip(outputs)
      : outputs[0].data as ArrayBuffer;

    return {
      success: true,
      outputs: outputs.length > 1 ? [{
        id: 'zip',
        type: 'file',
        label: 'Converted Images (ZIP)',
        data: zipData,
        filename: `webp-converted-${new Date().toISOString().split('T')[0]}.zip`,
        mimeType: 'application/zip',
        size: zipData.byteLength,
      }] : outputs,
      metadata: { imageCount: files.length },
    };
  }

  private async heicToJpg(
    id: string,
    files: any[],
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const outputFormat = inputs.outputFormat as string || 'jpeg';
    const quality = (inputs.quality as number || 90) / 100;
    const preserveExif = settings.preserveExif !== false;

    this.reportProgress(id, { stage: 'loading', progress: 5, message: `Converting ${files.length} HEIC images...` });

    const outputs: WorkerOutput[] = [];
    const mimeType = outputFormat === 'jpeg' ? 'image/jpeg' : 'image/png';
    const ext = outputFormat === 'jpeg' ? 'jpg' : 'png';

    for (let i = 0; i < files.length; i++) {
      this.reportProgress(id, {
        stage: 'converting',
        progress: 5 + (i / files.length) * 90,
        message: `Converting ${files[i].name}...`,
      });

      try {
        // Use heic2any library (would need to be imported)
        // For now, fallback to canvas if browser supports HEIC
        const blob = new Blob([files[i].data], { type: 'image/heic' });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('HEIC not supported'));
          img.src = url;
        });
        URL.revokeObjectURL(url);

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);

        const outBlob = await this.imageToBlob(canvas, mimeType, quality);
        const arrayBuffer = await outBlob.arrayBuffer();

        outputs.push({
          id: `img-${i}`,
          type: 'file',
          label: files[i].name,
          data: arrayBuffer,
          filename: `${files[i].name.replace(/\.heic$/i, '')}.${ext}`,
          mimeType,
          size: arrayBuffer.byteLength,
        });
      } catch (error) {
        outputs.push({
          id: `img-${i}`,
          type: 'file',
          label: files[i].name,
          data: new TextEncoder().encode(`Error: ${error instanceof Error ? error.message : 'HEIC conversion failed'}`).buffer,
          filename: `${files[i].name}.error.txt`,
          mimeType: 'text/plain',
          size: 0,
        });
      }
    }

    const zipData = outputs.length > 1
      ? await this.createZip(outputs)
      : outputs[0].data as ArrayBuffer;

    return {
      success: true,
      outputs: outputs.length > 1 ? [{
        id: 'zip',
        type: 'file',
        label: 'Converted Images (ZIP)',
        data: zipData,
        filename: `heic-converted-${new Date().toISOString().split('T')[0]}.zip`,
        mimeType: 'application/zip',
        size: zipData.byteLength,
      }] : outputs,
      metadata: { imageCount: files.length },
    };
  }

  private async makePassportPhoto(
    id: string,
    file: any,
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const country = inputs.country as string || 'us';
    const customWidth = inputs.customWidth as number || 35;
    const customHeight = inputs.customHeight as number || 45;
    const background = inputs.background as string || 'white';
    const printLayout = inputs.printLayout !== false;
    const paperSize = settings.paperSize as string || '4x6';

    const dimensions: Record<string, { width: number; height: number; dpi: number }> = {
      us: { width: 2, height: 2, dpi: 300 }, // inches
      in: { width: 35, height: 45, dpi: 300 }, // mm
      uk: { width: 35, height: 45, dpi: 300 },
      eu: { width: 35, height: 45, dpi: 300 },
      ca: { width: 50, height: 70, dpi: 300 },
      au: { width: 35, height: 45, dpi: 300 },
      custom: { width: customWidth, height: customHeight, dpi: 300 },
    };

    const dim = dimensions[country] || dimensions.custom;
    const dpi = dim.dpi;
    const pxPerMm = dpi / 25.4;

    let targetWidthPx: number, targetHeightPx: number;
    if (country === 'us') {
      targetWidthPx = Math.round(dim.width * dpi);
      targetHeightPx = Math.round(dim.height * dpi);
    } else {
      targetWidthPx = Math.round(dim.width * pxPerMm);
      targetHeightPx = Math.round(dim.height * pxPerMm);
    }

    this.reportProgress(id, { stage: 'loading', progress: 10, message: 'Loading image...' });

    const img = await this.loadImage(file.data, file.type);

    // Simple face detection placeholder - in production would use a model
    const faceBox = this.detectFace(img);

    this.reportProgress(id, { stage: 'processing', progress: 40, message: 'Cropping to passport format...' });

    let sourceX = 0, sourceY = 0, sourceW = img.width, sourceH = img.height;

    if (faceBox) {
      const faceAspect = faceBox.width / faceBox.height;
      const targetAspect = targetWidthPx / targetHeightPx;

      if (faceAspect > targetAspect) {
        sourceH = faceBox.height;
        sourceW = Math.round(sourceH * targetAspect);
      } else {
        sourceW = faceBox.width;
        sourceH = Math.round(sourceW / targetAspect);
      }

      sourceX = Math.max(0, Math.min(faceBox.x + faceBox.width / 2 - sourceW / 2, img.width - sourceW));
      sourceY = Math.max(0, Math.min(faceBox.y + faceBox.height / 2 - sourceH / 2, img.height - sourceH));
    } else {
      // Center crop
      const imgAspect = img.width / img.height;
      const targetAspect = targetWidthPx / targetHeightPx;

      if (imgAspect > targetAspect) {
        sourceH = img.height;
        sourceW = Math.round(sourceH * targetAspect);
      } else {
        sourceW = img.width;
        sourceH = Math.round(sourceW / targetAspect);
      }

      sourceX = Math.round((img.width - sourceW) / 2);
      sourceY = Math.round((img.height - sourceH) / 2);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidthPx;
    canvas.height = targetHeightPx;
    const ctx = canvas.getContext('2d')!;

    // Background
    const bgColors: Record<string, string> = {
      white: '#ffffff',
      'light-blue': '#e6f0fa',
      'light-gray': '#f0f0f0',
      auto: 'transparent',
    };
    const bgColor = bgColors[background] || '#ffffff';

    if (bgColor !== 'transparent') {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, targetWidthPx, targetHeightPx);
    }

    ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, targetWidthPx, targetHeightPx);

    this.reportProgress(id, { stage: 'saving', progress: 80, message: 'Saving passport photo...' });

    const photoBlob = await this.imageToBlob(canvas, 'image/jpeg', 0.95);
    const photoArrayBuffer = await photoBlob.arrayBuffer();

    let outputs: WorkerOutput[] = [{
      id: 'photo',
      type: 'file',
      label: 'Passport Photo',
      data: photoArrayBuffer,
      filename: `passport-${country}-${new Date().toISOString().split('T')[0]}.jpg`,
      mimeType: 'image/jpeg',
      size: photoArrayBuffer.byteLength,
    }];

    if (printLayout) {
      this.reportProgress(id, { stage: 'layout', progress: 90, message: 'Creating print layout...' });

      const paperSizes: Record<string, { width: number; height: number }> = {
        a4: { width: 2480, height: 3508 }, // 300 DPI A4
        letter: { width: 2550, height: 3300 },
        '4x6': { width: 1800, height: 1200 }, // 4x6 at 300 DPI
      };

      const paper = paperSizes[paperSize] || paperSizes['4x6'];
      const layoutCanvas = document.createElement('canvas');
      layoutCanvas.width = paper.width;
      layoutCanvas.height = paper.height;
      const lctx = layoutCanvas.getContext('2d')!;

      lctx.fillStyle = '#ffffff';
      lctx.fillRect(0, 0, paper.width, paper.height);

      // Calculate how many photos fit
      const spacing = Math.round(20 * dpi / 300);
      const photosPerRow = Math.floor((paper.width + spacing) / (targetWidthPx + spacing));
      const photosPerCol = Math.floor((paper.height + spacing) / (targetHeightPx + spacing));
      const totalPhotos = photosPerRow * photosPerCol;

      for (let row = 0; row < photosPerCol; row++) {
        for (let col = 0; col < photosPerRow; col++) {
          const x = spacing + col * (targetWidthPx + spacing);
          const y = spacing + row * (targetHeightPx + spacing);
          lctx.drawImage(canvas, x, y, targetWidthPx, targetHeightPx);
        }
      }

      const layoutBlob = await this.imageToBlob(layoutCanvas, 'image/jpeg', 0.95);
      const layoutArrayBuffer = await layoutBlob.arrayBuffer();

      outputs.push({
        id: 'layout',
        type: 'file',
        label: `Print Layout (${totalPhotos} photos)`,
        data: layoutArrayBuffer,
        filename: `passport-${country}-layout-${paperSize}-${new Date().toISOString().split('T')[0]}.jpg`,
        mimeType: 'image/jpeg',
        size: layoutArrayBuffer.byteLength,
      });
    }

    return {
      success: true,
      outputs,
      metadata: { country, dimensions: `${dim.width}x${dim.height}`, printLayout },
    };
  }

  private detectFace(img: HTMLImageElement): { x: number; y: number; width: number; height: number } | null {
    // Placeholder - would use a proper face detection model in production
    // For now, return center region as face estimate
    const size = Math.min(img.width, img.height) * 0.6;
    return {
      x: (img.width - size) / 2,
      y: (img.height - size) / 2,
      width: size,
      height: size,
    };
  }

  private async createZip(outputs: WorkerOutput[]): Promise<ArrayBuffer> {
    if (outputs.length === 1) {
      return outputs[0].data as ArrayBuffer;
    }

    const encoder = new TextEncoder();
    const entries: Uint8Array[] = [];
    let offset = 0;

    for (const output of outputs) {
      const nameBytes = encoder.encode(output.filename || 'file');
      const data = new Uint8Array(output.data as ArrayBuffer);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const view = new DataView(localHeader.buffer);
      view.setUint32(0, 0x04034b50, true);
      view.setUint16(4, 20, true);
      view.setUint16(6, 0, true);
      view.setUint16(8, 0, true);
      view.setUint16(10, 0, true);
      view.setUint16(12, 0, true);
      view.setUint32(14, 0, true);
      view.setUint32(18, data.length, true);
      view.setUint32(22, data.length, true);
      view.setUint16(26, nameBytes.length, true);
      view.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      entries.push(localHeader);
      entries.push(data);
      offset += localHeader.length + data.length;
    }

    const centralDirEntries: Uint8Array[] = [];
    let centralDirOffset = offset;

    for (const output of outputs) {
      const nameBytes = encoder.encode(output.filename || 'file');
      const data = new Uint8Array(output.data as ArrayBuffer);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const view = new DataView(centralHeader.buffer);
      view.setUint32(0, 0x02014b50, true);
      view.setUint16(4, 20, true);
      view.setUint16(6, 20, true);
      view.setUint16(8, 0, true);
      view.setUint16(10, 0, true);
      view.setUint16(12, 0, true);
      view.setUint32(14, 0, true);
      view.setUint32(16, data.length, true);
      view.setUint32(20, data.length, true);
      view.setUint32(24, data.length, true);
      view.setUint16(28, nameBytes.length, true);
      view.setUint16(30, 0, true);
      view.setUint16(32, 0, true);
      view.setUint16(34, 0, true);
      view.setUint16(36, 0, true);
      view.setUint32(38, 0, true);
      view.setUint32(42, centralDirOffset, true);
      centralHeader.set(nameBytes, 46);

      centralDirEntries.push(centralHeader);
      centralDirOffset += centralHeader.length;
    }

    const endHeader = new Uint8Array(22);
    const endView = new DataView(endHeader.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, outputs.length, true);
    endView.setUint16(10, outputs.length, true);
    endView.setUint32(12, centralDirOffset - offset, true);
    endView.setUint32(16, offset, true);
    endView.setUint16(20, 0, true);

    const totalLength = offset + centralDirEntries.reduce((sum, e) => sum + e.length, 0) + endHeader.length;
    const result = new Uint8Array(totalLength);
    let pos = 0;

    for (const entry of entries) {
      result.set(entry, pos);
      pos += entry.length;
    }

    for (const entry of centralDirEntries) {
      result.set(entry, pos);
      pos += entry.length;
    }

    result.set(endHeader, pos);

    return result.buffer;
  }
}

const worker = new ImageEngineWorker();
self.onmessage = (event: MessageEvent<WorkerMessage>) => {
  worker['handleMessage'](event.data);
};