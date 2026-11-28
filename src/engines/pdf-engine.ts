import { BaseWorker } from './worker-base';
import type {
  WorkerMessage,
  WorkerExecutionRequest,
  WorkerProgressPayload,
  WorkerResultPayload,
  WorkerOutput,
} from './worker-base';

interface PDFEngineConfig {
  engineId: string;
}

class PDFEngineWorker extends BaseWorker {
  private pdfLib: any = null;
  private pdfjs: any = null;

  getWorkerUrl(): string {
    return new URL('./pdf-engine.worker.ts', import.meta.url).href;
  }

  getEngineId(): string {
    return 'pdf-engine';
  }

  protected async handleInit(payload: PDFEngineConfig): Promise<void> {
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
      const pdfjs = await import('pdfjs-dist');

      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).href;

      this.pdfLib = { PDFDocument, StandardFonts, rgb, degrees };
      this.pdfjs = pdfjs;

      this.postMessage({ type: 'ready', id: payload.id } as WorkerMessage);
    } catch (error) {
      this.postMessage({
        type: 'error',
        id: payload.id,
        error: `Failed to initialize PDF engine: ${error instanceof Error ? error.message : String(error)}`,
      } as WorkerMessage);
    }
  }

  protected async handleExecute(
    id: string,
    request: WorkerExecutionRequest
  ): Promise<void> {
    const { toolId, inputs, files, settings } = request;

    try {
      this.reportProgress(id, { stage: 'loading', progress: 5, message: 'Loading PDF...' });

      let result: WorkerResultPayload;

      switch (toolId) {
        case 'pdf-compressor':
          result = await this.compressPDF(id, files[0], inputs, settings);
          break;
        case 'pdf-merge':
          result = await this.mergePDFs(id, files, inputs, settings);
          break;
        case 'pdf-split':
          result = await this.splitPDF(id, files[0], inputs, settings);
          break;
        case 'pdf-to-jpg':
          result = await this.pdfToJPG(id, files[0], inputs, settings);
          break;
        case 'jpg-to-pdf':
          result = await this.jpgToPDF(id, files, inputs, settings);
          break;
        case 'pdf-text-extractor':
          result = await this.extractText(id, files[0], inputs, settings);
          break;
        default:
          throw new Error(`Unknown PDF tool: ${toolId}`);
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
        this.handleInit(message.payload as PDFEngineConfig);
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

  private async compressPDF(
    id: string,
    file: any,
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const { PDFDocument } = this.pdfLib;
    const level = inputs.compressionLevel as string || 'balanced';
    const removeUnused = inputs.removeUnusedObjects !== false;
    const compressImages = inputs.compressImages !== false;
    const downsample = inputs.downsampleImages === true;
    const targetDPI = settings.targetDPI as number || 150;

    this.reportProgress(id, { stage: 'parsing', progress: 15, message: 'Parsing PDF...' });
    const pdfDoc = await PDFDocument.load(file.data, { ignoreEncryption: true });

    this.reportProgress(id, { stage: 'processing', progress: 30, message: 'Optimizing...' });

    if (removeUnused) {
      // pdf-lib doesn't have direct unused object removal, but we can re-save
    }

    if (compressImages || downsample) {
      // Image compression would require rasterizing and re-embedding
      // This is a placeholder for the actual implementation
    }

    this.reportProgress(id, { stage: 'saving', progress: 80, message: 'Saving compressed PDF...' });
    const compressionOptions = {
      objectsPerStream: level === 'extreme' ? 100 : level === 'balanced' ? 50 : 10,
      addDefaultPage: false,
    };

    const pdfBytes = await pdfDoc.save({ ...compressionOptions, useObjectStreams: true });

    this.reportProgress(id, { stage: 'complete', progress: 100, message: 'Done' });

    return {
      success: true,
      outputs: [{
        id: 'compressed',
        type: 'file',
        label: 'Compressed PDF',
        data: pdfBytes,
        filename: `compressed-${file.name}`,
        mimeType: 'application/pdf',
        size: pdfBytes.byteLength,
      }],
      metadata: { originalSize: file.size, compressedSize: pdfBytes.byteLength },
    };
  }

  private async mergePDFs(
    id: string,
    files: any[],
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const { PDFDocument } = this.pdfLib;
    const addBookmarks = inputs.addBookmarks !== false;

    this.reportProgress(id, { stage: 'loading', progress: 10, message: `Loading ${files.length} PDFs...` });

    const mergedPdf = await PDFDocument.create();

    for (let i = 0; i < files.length; i++) {
      this.reportProgress(id, {
        stage: 'merging',
        progress: 10 + (i / files.length) * 70,
        message: `Merging ${files[i].name}...`,
      });

      const pdf = await PDFDocument.load(files[i].data, { ignoreEncryption: true });
      const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());

      let pageIndex = mergedPdf.getPageCount();
      pages.forEach((page) => {
        mergedPdf.addPage(page);
        if (addBookmarks) {
          // Add outline/bookmark - simplified
        }
      });
    }

    this.reportProgress(id, { stage: 'saving', progress: 85, message: 'Saving merged PDF...' });
    const pdfBytes = await mergedPdf.save();

    return {
      success: true,
      outputs: [{
        id: 'merged',
        type: 'file',
        label: 'Merged PDF',
        data: pdfBytes,
        filename: `merged-${new Date().toISOString().split('T')[0]}.pdf`,
        mimeType: 'application/pdf',
        size: pdfBytes.byteLength,
      }],
      metadata: { fileCount: files.length },
    };
  }

  private async splitPDF(
    id: string,
    file: any,
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const { PDFDocument } = this.pdfLib;
    const mode = inputs.splitMode as string || 'pages';
    const ranges = inputs.pageRanges as string || '';
    const everyN = inputs.pagesPerFile as number || 1;

    this.reportProgress(id, { stage: 'parsing', progress: 15, message: 'Parsing PDF...' });
    const pdfDoc = await PDFDocument.load(file.data, { ignoreEncryption: true });
    const pageCount = pdfDoc.getPageCount();

    let pageGroups: number[][] = [];

    if (mode === 'pages') {
      pageGroups = Array.from({ length: pageCount }, (_, i) => [i]);
    } else if (mode === 'ranges' && ranges) {
      pageGroups = this.parseRanges(ranges, pageCount);
    } else if (mode === 'every-n') {
      for (let i = 0; i < pageCount; i += everyN) {
        pageGroups.push(Array.from({ length: Math.min(everyN, pageCount - i) }, (_, j) => i + j));
      }
    }

    this.reportProgress(id, { stage: 'splitting', progress: 30, message: `Creating ${pageGroups.length} files...` });

    const outputs: WorkerOutput[] = [];

    for (let i = 0; i < pageGroups.length; i++) {
      this.reportProgress(id, {
        stage: 'splitting',
        progress: 30 + (i / pageGroups.length) * 60,
        message: `Creating part ${i + 1}/${pageGroups.length}...`,
      });

      const newPdf = await PDFDocument.create();
      const pages = await newPdf.copyPages(pdfDoc, pageGroups[i]);
      pages.forEach(p => newPdf.addPage(p));

      const pdfBytes = await newPdf.save();
      outputs.push({
        id: `part-${i + 1}`,
        type: 'file',
        label: `Part ${i + 1} (pages ${pageGroups[i][0] + 1}-${pageGroups[i][pageGroups[i].length - 1] + 1})`,
        data: pdfBytes,
        filename: `split-${file.name.replace('.pdf', '')}-part${i + 1}.pdf`,
        mimeType: 'application/pdf',
        size: pdfBytes.byteLength,
      });
    }

    // Create ZIP
    const zipData = await this.createZip(outputs.map(o => ({
      name: o.filename!,
      data: o.data as ArrayBuffer,
    })));

    return {
      success: true,
      outputs: [{
        id: 'zip',
        type: 'file',
        label: 'Split PDFs (ZIP)',
        data: zipData,
        filename: `split-${file.name.replace('.pdf', '')}.zip`,
        mimeType: 'application/zip',
        size: zipData.byteLength,
      }],
      metadata: { partCount: pageGroups.length },
    };
  }

  private parseRanges(rangesStr: string, maxPage: number): number[][] {
    const groups: number[][] = [];
    const parts = rangesStr.split(',').map(s => s.trim());

    for (const part of parts) {
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(n => parseInt(n.trim(), 10));
        const validStart = Math.max(1, Math.min(start, maxPage));
        const validEnd = Math.max(1, Math.min(end, maxPage));
        if (validStart <= validEnd) {
          groups.push(Array.from({ length: validEnd - validStart + 1 }, (_, i) => validStart - 1 + i));
        }
      } else {
        const page = parseInt(part, 10);
        if (page >= 1 && page <= maxPage) {
          groups.push([page - 1]);
        }
      }
    }

    return groups;
  }

  private async pdfToJPG(
    id: string,
    file: any,
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const quality = inputs.quality as string || 'medium';
    const allPages = inputs.allPages !== false;
    const pageRange = inputs.pageRange as string || '';

    const dpiMap = { low: 72, medium: 150, high: 300 };
    const dpi = dpiMap[quality as keyof typeof dpiMap] || 150;
    const scale = dpi / 72;

    this.reportProgress(id, { stage: 'loading', progress: 10, message: 'Loading PDF for rendering...' });

    const pdf = await this.pdfjs.getDocument({ data: file.data }).promise;
    const numPages = pdf.numPages;

    let pageIndices: number[] = [];
    if (allPages) {
      pageIndices = Array.from({ length: numPages }, (_, i) => i);
    } else if (pageRange) {
      pageIndices = this.parseRanges(pageRange, numPages).flat();
    } else {
      pageIndices = [0];
    }

    this.reportProgress(id, { stage: 'rendering', progress: 20, message: `Rendering ${pageIndices.length} pages...` });

    const outputs: WorkerOutput[] = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    for (let i = 0; i < pageIndices.length; i++) {
      this.reportProgress(id, {
        stage: 'rendering',
        progress: 20 + (i / pageIndices.length) * 70,
        message: `Rendering page ${pageIndices[i] + 1}/${numPages}...`,
      });

      const page = await pdf.getPage(pageIndices[i] + 1);
      const viewport = page.getViewport({ scale });

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: ctx, viewport }).promise;

      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob(resolve!, 'image/jpeg', quality === 'high' ? 0.95 : quality === 'medium' ? 0.85 : 0.75);
      });

      const arrayBuffer = await blob.arrayBuffer();

      outputs.push({
        id: `page-${pageIndices[i] + 1}`,
        type: 'file',
        label: `Page ${pageIndices[i] + 1}`,
        data: arrayBuffer,
        filename: `${file.name.replace('.pdf', '')}-page-${pageIndices[i] + 1}.jpg`,
        mimeType: 'image/jpeg',
        size: arrayBuffer.byteLength,
      });
    }

    const zipData = await this.createZip(outputs.map(o => ({
      name: o.filename!,
      data: o.data as ArrayBuffer,
    })));

    return {
      success: true,
      outputs: [{
        id: 'zip',
        type: 'file',
        label: 'JPG Images (ZIP)',
        data: zipData,
        filename: `pdf-pages-${file.name.replace('.pdf', '')}.zip`,
        mimeType: 'application/zip',
        size: zipData.byteLength,
      }],
      metadata: { pageCount: pageIndices.length },
    };
  }

  private async jpgToPDF(
    id: string,
    files: any[],
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const { PDFDocument, rgb } = this.pdfLib;
    const pageSize = inputs.pageSize as string || 'auto';
    const orientation = inputs.orientation as string || 'auto';
    const margins = inputs.margins !== false;

    this.reportProgress(id, { stage: 'loading', progress: 10, message: `Loading ${files.length} images...` });

    const pdfDoc = await PDFDocument.create();

    for (let i = 0; i < files.length; i++) {
      this.reportProgress(id, {
        stage: 'processing',
        progress: 10 + (i / files.length) * 80,
        message: `Adding ${files[i].name}...`,
      });

      let image;
      const mimeType = files[i].type;
      if (mimeType === 'image/png' || files[i].name.endsWith('.png')) {
        image = await pdfDoc.embedPng(files[i].data);
      } else {
        image = await pdfDoc.embedJpg(files[i].data);
      }

      const imgWidth = image.width;
      const imgHeight = image.height;
      const aspectRatio = imgWidth / imgHeight;

      let pageWidth: number, pageHeight: number;

      if (pageSize === 'a4') {
        pageWidth = 595.28; // A4 in points
        pageHeight = 841.89;
      } else if (pageSize === 'letter') {
        pageWidth = 612;
        pageHeight = 792;
      } else {
        // auto - fit image
        pageWidth = imgWidth;
        pageHeight = imgHeight;
      }

      if (orientation === 'landscape' && pageSize !== 'auto') {
        [pageWidth, pageHeight] = [pageHeight, pageWidth];
      } else if (orientation === 'auto' && pageSize !== 'auto') {
        if (aspectRatio > 1) {
          [pageWidth, pageHeight] = [pageHeight, pageWidth];
        }
      }

      const page = pdfDoc.addPage([pageWidth, pageHeight]);

      let drawWidth = pageWidth;
      let drawHeight = pageHeight;

      if (margins && pageSize !== 'auto') {
        const margin = 36; // 0.5 inch
        drawWidth = pageWidth - margin * 2;
        drawHeight = pageHeight - margin * 2;

        const pageAspect = drawWidth / drawHeight;
        if (aspectRatio > pageAspect) {
          drawHeight = drawWidth / aspectRatio;
        } else {
          drawWidth = drawHeight * aspectRatio;
        }
      }

      const x = (pageWidth - drawWidth) / 2;
      const y = (pageHeight - drawHeight) / 2;

      page.drawImage(image, { x, y, width: drawWidth, height: drawHeight });
    }

    this.reportProgress(id, { stage: 'saving', progress: 95, message: 'Saving PDF...' });
    const pdfBytes = await pdfDoc.save();

    return {
      success: true,
      outputs: [{
        id: 'pdf',
        type: 'file',
        label: 'PDF Document',
        data: pdfBytes,
        filename: `images-to-pdf-${new Date().toISOString().split('T')[0]}.pdf`,
        mimeType: 'application/pdf',
        size: pdfBytes.byteLength,
      }],
      metadata: { imageCount: files.length },
    };
  }

  private async extractText(
    id: string,
    file: any,
    inputs: Record<string, unknown>,
    settings: Record<string, unknown>
  ): Promise<WorkerResultPayload> {
    const preserveLayout = inputs.preserveLayout !== false;
    const pageByPage = inputs.pageByPage === true;

    this.reportProgress(id, { stage: 'loading', progress: 10, message: 'Loading PDF...' });

    const pdf = await this.pdfjs.getDocument({ data: file.data }).promise;
    const numPages = pdf.numPages;

    let fullText = '';
    const pageTexts: string[] = [];

    for (let i = 0; i < numPages; i++) {
      this.reportProgress(id, {
        stage: 'extracting',
        progress: 10 + (i / numPages) * 85,
        message: `Extracting page ${i + 1}/${numPages}...`,
      });

      const page = await pdf.getPage(i + 1);
      const content = await page.getTextContent();

      let pageText = '';
      let lastY = -1;

      for (const item of content.items) {
        if ('str' in item) {
          const transform = item.transform;
          const y = transform[5];

          if (preserveLayout && lastY !== -1 && Math.abs(y - lastY) > 5) {
            pageText += '\n';
          }
          pageText += item.str + ' ';
          lastY = y;
        }
      }

      pageTexts.push(pageText.trim());
      fullText += (pageByPage ? `--- Page ${i + 1} ---\n` : '') + pageText.trim() + '\n\n';
    }

    const textBlob = new Blob([fullText], { type: 'text/plain' });
    const textArrayBuffer = await textBlob.arrayBuffer();

    return {
      success: true,
      outputs: [
        {
          id: 'text',
          type: 'text',
          label: 'Extracted Text',
          data: fullText,
        },
        {
          id: 'file',
          type: 'file',
          label: 'Text File',
          data: textArrayBuffer,
          filename: `extracted-${file.name.replace('.pdf', '')}.txt`,
          mimeType: 'text/plain',
          size: textArrayBuffer.byteLength,
        },
      ],
      metadata: { pageCount: numPages, charCount: fullText.length },
    };
  }

  private async createZip(files: { name: string; data: ArrayBuffer }[]): Promise<ArrayBuffer> {
    // Simple ZIP creation using JSZip-like approach
    // For now, return the first file if only one, or concat with simple headers
    if (files.length === 1) {
      return files[0].data;
    }

    // Minimal ZIP implementation
    const encoder = new TextEncoder();
    const entries: Uint8Array[] = [];
    let offset = 0;

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const data = new Uint8Array(file.data);

      // Local file header
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const view = new DataView(localHeader.buffer);
      view.setUint32(0, 0x04034b50, true); // Local file header signature
      view.setUint16(4, 20, true); // Version needed
      view.setUint16(6, 0, true); // Flags
      view.setUint16(8, 0, true); // Compression method (store)
      view.setUint16(10, 0, true); // Mod time
      view.setUint16(12, 0, true); // Mod date
      view.setUint32(14, 0, true); // CRC32
      view.setUint32(18, data.length, true); // Compressed size
      view.setUint32(22, data.length, true); // Uncompressed size
      view.setUint16(26, nameBytes.length, true); // Name length
      view.setUint16(28, 0, true); // Extra field length
      localHeader.set(nameBytes, 30);

      entries.push(localHeader);
      entries.push(data);
      offset += localHeader.length + data.length;
    }

    // Central directory
    const centralDirEntries: Uint8Array[] = [];
    let centralDirOffset = offset;

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const data = new Uint8Array(file.data);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const view = new DataView(centralHeader.buffer);
      view.setUint32(0, 0x02014b50, true); // Central directory signature
      view.setUint16(4, 20, true); // Version made by
      view.setUint16(6, 20, true); // Version needed
      view.setUint16(8, 0, true); // Flags
      view.setUint16(10, 0, true); // Compression
      view.setUint16(12, 0, true); // Mod time
      view.setUint16(14, 0, true); // Mod date
      view.setUint32(16, 0, true); // CRC32
      view.setUint32(20, data.length, true); // Compressed size
      view.setUint32(24, data.length, true); // Uncompressed size
      view.setUint16(28, nameBytes.length, true); // Name length
      view.setUint16(30, 0, true); // Extra length
      view.setUint16(32, 0, true); // Comment length
      view.setUint16(34, 0, true); // Disk number
      view.setUint16(36, 0, true); // Internal attributes
      view.setUint32(38, 0, true); // External attributes
      view.setUint32(42, centralDirOffset, true); // Local header offset
      centralHeader.set(nameBytes, 46);

      centralDirEntries.push(centralHeader);
      centralDirOffset += centralHeader.length;
    }

    // End of central directory
    const endHeader = new Uint8Array(22);
    const endView = new DataView(endHeader.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, centralDirOffset - offset, true);
    endView.setUint32(16, offset, true);
    endView.setUint16(20, 0, true);

    // Combine all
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

// Entry point
const worker = new PDFEngineWorker();
self.onmessage = (event: MessageEvent<WorkerMessage>) => {
  worker['handleMessage'](event.data);
};