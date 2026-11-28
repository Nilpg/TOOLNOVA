import { useState, useCallback, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@components/ui/Button';
import { getToolById, getCategoryById, type ToolManifest, type ToolInputSchema, type ToolOutputSchema, type ToolResult, type ToolOutput, type ToolExecutionContext } from '@tools/types';
import { executeTool } from '@tools/implementations';
import './ToolWorkspace.css';

interface ToolWorkspaceProps {
  tool: ToolManifest;
}

function ToolWorkspace({ tool }: ToolWorkspaceProps) {
  const navigate = useNavigate();
  const [inputs, setInputs] = useState<Record<string, unknown>>({});
  const [files, setFiles] = useState<Record<string, File[]>>({});
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [result, setResult] = useState<ToolResult | null>(null);
  const [progress, setProgress] = useState<{ stage: string; progress: number; message?: string } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'input' | 'settings' | 'result'>('input');
  const fileInputsRef = useRef<Record<string, HTMLInputElement>>({});

  useEffect(() => {
    tool.inputs.forEach(input => {
      if (input.defaultValue !== undefined) {
        setInputs(prev => ({ ...prev, [input.label]: input.defaultValue }));
      }
    });
    tool.settings?.forEach(setting => {
      if (setting.defaultValue !== undefined) {
        setSettings(prev => ({ ...prev, [setting.label]: setting.defaultValue }));
      }
    });
  }, [tool]);

  const handleInputChange = useCallback((label: string, value: unknown) => {
    setInputs(prev => ({ ...prev, [label]: value }));
    setError(null);
  }, []);

  const handleFileChange = useCallback((label: string, fileList: FileList | null) => {
    if (fileList) {
      const inputSchema = tool.inputs.find(i => i.label === label);
      const maxSize = inputSchema?.maxSize || 100 * 1024 * 1024;
      const validFiles = Array.from(fileList).filter(f => f.size <= maxSize);
      const invalidFiles = Array.from(fileList).filter(f => f.size > maxSize);

      if (invalidFiles.length > 0) {
        setError(`File(s) too large: ${invalidFiles.map(f => f.name).join(', ')} (max ${formatBytes(maxSize)})`);
      }

      setFiles(prev => ({ ...prev, [label]: validFiles }));
    } else {
      setFiles(prev => ({ ...prev, [label]: [] }));
    }
    setError(null);
  }, [tool.inputs]);

  const handleSettingChange = useCallback((label: string, value: unknown) => {
    setSettings(prev => ({ ...prev, [label]: value }));
  }, []);

  const validateInputs = useCallback((): string | null => {
    for (const input of tool.inputs) {
      if (input.required) {
        const value = inputs[input.label];
        const fileList = files[input.label];

        if (input.type === 'file') {
          if (!fileList || fileList.length === 0) {
            return `${input.label} is required`;
          }
          if (!input.multiple && fileList.length > 1) {
            return `${input.label}: only one file allowed`;
          }
        } else if (value === undefined || value === '' || (typeof value === 'string' && value.trim() === '')) {
          return `${input.label} is required`;
        }

        if (input.type === 'number' && typeof value === 'number') {
          if (input.min !== undefined && value < input.min) {
            return `${input.label} must be at least ${input.min}`;
          }
          if (input.max !== undefined && value > input.max) {
            return `${input.label} must be at most ${input.max}`;
          }
        }

        if (input.validation?.pattern && typeof value === 'string') {
          const regex = new RegExp(input.validation.pattern);
          if (!regex.test(value)) {
            return input.validation.message || `${input.label} format is invalid`;
          }
        }
      }
    }
    return null;
  }, [tool.inputs, inputs, files]);

  const executeTool = useCallback(async () => {
    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    setProcessing(true);
    setProgress({ stage: 'starting', progress: 0, message: 'Initializing...' });
    setResult(null);
    setError(null);
    setActiveTab('result');

    try {
      const context: ToolExecutionContext = {
        toolId: tool.id,
        inputs,
        files: Object.values(files).flat(),
        settings,
        abortSignal: new AbortSignal(),
        onProgress: (p) => setProgress(p),
        onLog: () => {},
      };

      const toolResult = await executeTool(tool.id, context);

      setResult(toolResult);
      if (!toolResult.success) {
        setError(toolResult.error || 'Processing failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setResult({ success: false, outputs: [], error: err instanceof Error ? err.message : 'Unknown error' });
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }, [tool, inputs, files, settings, validateInputs]);

  const resetTool = useCallback(() => {
    setInputs({});
    setFiles({});
    setSettings({});
    setResult(null);
    setProgress(null);
    setError(null);
    setActiveTab('input');
    tool.inputs.forEach(input => {
      if (input.defaultValue !== undefined) {
        setInputs(prev => ({ ...prev, [input.label]: input.defaultValue }));
      }
    });
    tool.settings?.forEach(setting => {
      if (setting.defaultValue !== undefined) {
        setSettings(prev => ({ ...prev, [setting.label]: setting.defaultValue }));
      }
    });
  }, [tool]);

  const downloadOutput = useCallback((output: ToolOutput) => {
    if (output.type === 'file' || output.type === 'blob') {
      const data = output.data as Blob | ArrayBuffer;
      const blob = data instanceof Blob ? data : new Blob([data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = output.filename || `output-${Date.now()}`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (output.type === 'text' || output.type === 'json') {
      const data = typeof output.data === 'object' ? JSON.stringify(output.data, null, 2) : String(output.data);
      const blob = new Blob([data], { type: output.mimeType || 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = output.filename || `output-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }, []);

  const renderInput = (input: ToolInputSchema) => {
    const value = inputs[input.label];
    const fileList = files[input.label] || [];
    const fileInputRef = fileInputsRef.current[input.label];

    switch (input.type) {
      case 'file': {
        const multiple = input.multiple || false;
        return (
          <div className="workspace__field">
            <label className="workspace__label">{input.label} <span className="workspace__required" aria-hidden="true">*</span></label>
            {input.description && <p className="workspace__help">{input.description}</p>}
            <div className="workspace__file-drop" onClick={() => fileInputRef?.click()}>
              <input
                ref={el => { if (el) fileInputsRef.current[input.label] = el; }}
                type="file"
                accept={input.accept}
                multiple={multiple}
                onChange={e => handleFileChange(input.label, e.target.files)}
                className="workspace__file-input"
                disabled={processing}
              />
              {fileList.length > 0 ? (
                <div className="workspace__files-selected">
                  {fileList.map((f, i) => (
                    <div key={i} className="workspace__file-item">
                      <span className="workspace__file-name">{f.name}</span>
                      <span className="workspace__file-size">{formatBytes(f.size)}</span>
                      <button type="button" className="workspace__file-remove" onClick={e => { e.stopPropagation(); handleFileChange(input.label, null); }}>×</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="workspace__drop-zone">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 10l-5 5-5-5M12 15V3" />
                  </svg>
                  <p>Drag & drop or click to select {input.accept ? `(${input.accept})` : ''}</p>
                  <span className="workspace__file-hint">Max size: {formatBytes(input.maxSize || 100 * 1024 * 1024)}</span>
                </div>
              )}
            </div>
          </div>
        );
      }
      case 'text':
      case 'textarea': {
        return (
          <div className="workspace__field">
            <label className="workspace__label">{input.label} <span className="workspace__required" aria-hidden="true">*</span></label>
            {input.description && <p className="workspace__help">{input.description}</p>}
            <textarea
              className="workspace__input workspace__textarea"
              value={value as string}
              onChange={e => handleInputChange(input.label, e.target.value)}
              placeholder={input.placeholder}
              disabled={processing}
              rows={input.type === 'textarea' ? 6 : 3}
            />
            {input.validation?.message && <p className="workspace__hint">{input.validation.message}</p>}
          </div>
        );
      }
      case 'number': {
        return (
          <div className="workspace__field">
            <label className="workspace__label">{input.label} <span className="workspace__required" aria-hidden="true">*</span></label>
            {input.description && <p className="workspace__help">{input.description}</p>}
            <input
              type="number"
              className="workspace__input"
              value={value as number}
              onChange={e => handleInputChange(input.label, parseFloat(e.target.value) || 0)}
              min={input.min}
              max={input.max}
              step={input.step}
              placeholder={input.placeholder}
              disabled={processing}
            />
          </div>
        );
      }
      case 'select': {
        return (
          <div className="workspace__field">
            <label className="workspace__label">{input.label} <span className="workspace__required" aria-hidden="true">*</span></label>
            {input.description && <p className="workspace__help">{input.description}</p>}
            <select
              className="workspace__input workspace__select"
              value={value as string}
              onChange={e => handleInputChange(input.label, e.target.value)}
              disabled={processing}
            >
              {input.options?.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        );
      }
      case 'boolean': {
        return (
          <div className="workspace__field workspace__field--checkbox">
            <label className="workspace__checkbox-label">
              <input
                type="checkbox"
                className="workspace__checkbox"
                checked={value as boolean}
                onChange={e => handleInputChange(input.label, e.target.checked)}
                disabled={processing}
              />
              <span className="workspace__checkbox-text">{input.label}</span>
            </label>
            {input.description && <p className="workspace__help">{input.description}</p>}
          </div>
        );
      }
      case 'color': {
        return (
          <div className="workspace__field">
            <label className="workspace__label">{input.label} <span className="workspace__required" aria-hidden="true">*</span></label>
            {input.description && <p className="workspace__help">{input.description}</p>}
            <div className="workspace__color-wrapper">
              <input
                type="color"
                className="workspace__color-input"
                value={value as string}
                onChange={e => handleInputChange(input.label, e.target.value)}
                disabled={processing}
              />
              <input
                type="text"
                className="workspace__input workspace__color-text"
                value={value as string}
                onChange={e => handleInputChange(input.label, e.target.value)}
                disabled={processing}
                maxLength={7}
              />
            </div>
          </div>
        );
      }
      case 'date': {
        return (
          <div className="workspace__field">
            <label className="workspace__label">{input.label} <span className="workspace__required" aria-hidden="true">*</span></label>
            {input.description && <p className="workspace__help">{input.description}</p>}
            <input
              type="date"
              className="workspace__input"
              value={value as string}
              onChange={e => handleInputChange(input.label, e.target.value)}
              disabled={processing}
            />
          </div>
        );
      }
      case 'datetime-local': {
        return (
          <div className="workspace__field">
            <label className="workspace__label">{input.label} <span className="workspace__required" aria-hidden="true">*</span></label>
            {input.description && <p className="workspace__help">{input.description}</p>}
            <input
              type="datetime-local"
              className="workspace__input"
              value={value as string}
              onChange={e => handleInputChange(input.label, e.target.value)}
              disabled={processing}
            />
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="tool-workspace">
      <header className="tool-workspace__header">
        <div className="tool-workspace__meta">
          <span className="tool-workspace__category">{getCategoryById(tool.category)?.name || tool.category}</span>
          <h1 className="tool-workspace__title">{tool.icon} {tool.name}</h1>
          <p className="tool-workspace__description">{tool.description}</p>
          <div className="tool-workspace__tags">
            {tool.tags.map(tag => (
              <span key={tag} className="tool-workspace__tag">{tag}</span>
            ))}
            <span className={`tool-workspace__status tool-workspace__status--${tool.status}`}>{tool.status}</span>
          </div>
        </div>
        {tool.privacyNote && (
          <div className="tool-workspace__privacy">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>{tool.privacyNote}</span>
          </div>
        )}
      </header>

      <div className="tool-workspace__tabs" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'input'}
          className={`tool-workspace__tab ${activeTab === 'input' ? 'active' : ''}`}
          onClick={() => setActiveTab('input')}
        >
          Input
        </button>
        {tool.settings && tool.settings.length > 0 && (
          <button
            role="tab"
            aria-selected={activeTab === 'settings'}
            className={`tool-workspace__tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        )}
        <button
          role="tab"
          aria-selected={activeTab === 'result'}
          className={`tool-workspace__tab ${activeTab === 'result' ? 'active' : ''}`}
          onClick={() => setActiveTab('result')}
          disabled={!result && !processing}
        >
          Result
        </button>
      </div>

      {activeTab === 'input' && (
        <div className="tool-workspace__panel" role="tabpanel">
          <div className="tool-workspace__inputs">
            {tool.inputs.map(input => renderInput(input))}
          </div>
          <div className="tool-workspace__actions">
            <Button variant="secondary" onClick={resetTool} disabled={processing}>Reset</Button>
            <Button variant="primary" size="lg" onClick={executeTool} disabled={processing} loading={processing}>
              {tool.inputs.some(i => i.type === 'file') ? 'Process Files' : 'Calculate'}
            </Button>
          </div>
          {error && (
            <div className="tool-workspace__error" role="alert">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && tool.settings && (
        <div className="tool-workspace__panel" role="tabpanel">
          <div className="tool-workspace__inputs">
            {tool.settings.map(input => renderInput(input))}
          </div>
        </div>
      )}

      {activeTab === 'result' && (
        <div className="tool-workspace__panel" role="tabpanel">
          {processing && progress && (
            <div className="tool-workspace__progress">
              <div className="tool-workspace__progress-bar">
                <div className="tool-workspace__progress-fill" style={{ width: `${progress.progress}%` }} />
              </div>
              <div className="tool-workspace__progress-info">
                <span>{progress.message || progress.stage}</span>
                <span>{progress.progress}%</span>
              </div>
            </div>
          )}

          {result && result.success && (
            <div className="tool-workspace__result">
              <div className="tool-workspace__result-header">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <h3>Processing Complete</h3>
              </div>
              {result.warnings && result.warnings.length > 0 && (
                <div className="tool-workspace__warnings">
                  {result.warnings.map((w, i) => (
                    <div key={i} className="tool-workspace__warning">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="17" x2="12.01" y2="17" />
                      </svg>
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="tool-workspace__outputs">
                {result.outputs.map((output, i) => (
                  <div key={i} className="tool-workspace__output">
                    <div className="tool-workspace__output-info">
                      <div className="tool-workspace__output-icon">
                        {output.type === 'file' && (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                            <polyline points="10 9 9 9 8 9" />
                          </svg>
                        )}
                        {output.type === 'text' && (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                            <polyline points="10 9 9 9 8 9" />
                          </svg>
                        )}
                        {output.type === 'json' && (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M8 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7" />
                            <polyline points="16 3 16 7 20 7" />
                            <line x1="8" y1="11" x2="16" y2="11" />
                            <line x1="8" y1="15" x2="16" y2="15" />
                          </svg>
                        )}
                      </div>
                      <div className="tool-workspace__output-details">
                        <h4>{output.label}</h4>
                        <p>
                          {output.filename && <span>{output.filename}</span>}
                          {output.size && <span>{formatBytes(output.size)}</span>}
                        </p>
                      </div>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => downloadOutput(output)}>
                      Download
                    </Button>
                  </div>
                ))}
              </div>
              {result.metadata && (
                <details className="tool-workspace__metadata">
                  <summary>Metadata</summary>
                  <pre>{JSON.stringify(result.metadata, null, 2)}</pre>
                </details>
              )}
            </div>
          )}

          {result && !result.success && !processing && (
            <div className="tool-workspace__result tool-workspace__result--error">
              <div className="tool-workspace__result-header">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                <h3>Processing Failed</h3>
              </div>
              <p>{result.error || 'Unknown error occurred'}</p>
              <Button variant="secondary" onClick={() => setActiveTab('input')}>Try Again</Button>
            </div>
          )}

          {!result && !processing && (
            <div className="tool-workspace__empty">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              <p>Configure inputs and click <strong>{tool.inputs.some(i => i.type === 'file') ? 'Process Files' : 'Calculate'}</strong> to see results</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = toolId ? getToolById(toolId) : null;

  if (!tool) {
    return (
      <div className="tool-page__not-found">
        <h1>Tool Not Found</h1>
        <p>The tool "{toolId}" does not exist.</p>
        <a href="/tools">Browse all tools</a>
      </div>
    );
  }

  return <ToolWorkspace tool={tool} />;
}