import type { ToolManifest, ToolExecutionContext, ToolResult } from '@tools/types';

export function createNativeToolExecutor(toolId: string) {
  return async function executeNativeTool(context: ToolExecutionContext): Promise<ToolResult> {
    const { inputs, files, settings } = context;

    try {
      switch (toolId) {
        case 'json-formatter': {
          const inputText = inputs['JSON Input'] as string;
          const action = inputs['Action'] as string;
          const sortKeys = inputs['Sort keys'] as boolean;
          const indent = inputs['Indent Spaces'] as number;

          let parsed: any;
          try {
            parsed = JSON.parse(inputText);
          } catch (e) {
            return { success: false, outputs: [], error: `Invalid JSON: ${e instanceof Error ? e.message : 'Parse error'}` };
          }

          let output: string;
          if (action === 'minify') {
            output = JSON.stringify(parsed);
          } else if (action === 'validate') {
            output = '✓ Valid JSON';
          } else if (action === 'tree') {
            output = generateTreeView(parsed, '', true);
          } else {
            output = JSON.stringify(parsed, sortKeys ? Object.keys(parsed).sort() : null, indent);
          }

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'Formatted JSON', data: output },
              { id: 'file', type: 'file', label: 'JSON File', data: new TextEncoder().encode(output).buffer, filename: `formatted-${Date.now()}.json`, mimeType: 'application/json' },
            ],
            metadata: { action, valid: true },
          };
        }

        case 'base64-encoder': {
          const mode = inputs['Mode'] as string;
          const urlSafe = settings['URL-safe encoding (replace +/ with -_)'] as boolean;
          const mimeLines = settings['Add line breaks (MIME)'] as boolean;

          let result: string;

          if (mode === 'encode-text') {
            const text = inputs['Text Input'] as string;
            result = btoa(text);
            if (urlSafe) result = result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
            if (mimeLines) result = result.match(/.{1,76}/g)?.join('\n') || result;
          } else if (mode === 'decode-text') {
            const b64 = inputs['Text Input'] as string;
            let cleaned = b64;
            if (urlSafe) cleaned = cleaned.replace(/-/g, '+').replace(/_/g, '/');
            while (cleaned.length % 4) cleaned += '=';
            result = atob(cleaned);
          } else if (mode === 'encode-file') {
            const file = files[0];
            if (!file) return { success: false, outputs: [], error: 'No file provided' };
            const arrayBuffer = await file.arrayBuffer();
            const bytes = new Uint8Array(arrayBuffer);
            let binary = '';
            for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
            result = btoa(binary);
            if (urlSafe) result = result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
            if (mimeLines) result = result.match(/.{1,76}/g)?.join('\n') || result;
          } else if (mode === 'decode-file') {
            const b64 = inputs['Text Input'] as string;
            let cleaned = b64;
            if (urlSafe) cleaned = cleaned.replace(/-/g, '+').replace(/_/g, '/');
            while (cleaned.length % 4) cleaned += '=';
            const binary = atob(cleaned);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            return {
              success: true,
              outputs: [
                { id: 'result', type: 'file', label: 'Decoded File', data: bytes.buffer, filename: `decoded-${Date.now()}`, mimeType: 'application/octet-stream' },
              ],
            };
          } else {
            return { success: false, outputs: [], error: 'Unknown mode' };
          }

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'Base64 Result', data: result },
            ],
          };
        }

        case 'url-encoder': {
          const mode = inputs['Mode'] as string;
          const text = inputs['Text Input'] as string;
          const spacesAsPlus = settings['Encode spaces as + (form data)'] as boolean;

          let result: string;

          switch (mode) {
            case 'encode':
              result = encodeURI(text);
              break;
            case 'decode':
              try { result = decodeURI(text); } catch { return { success: false, outputs: [], error: 'Invalid URI encoding' }; }
              break;
            case 'encode-component':
              result = encodeURIComponent(text);
              if (spacesAsPlus) result = result.replace(/%20/g, '+');
              break;
            case 'decode-component':
              try { result = decodeURIComponent(text); } catch { return { success: false, outputs: [], error: 'Invalid URI component encoding' }; }
              break;
            default:
              return { success: false, outputs: [], error: 'Unknown mode' };
          }

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'URL Result', data: result },
            ],
          };
        }

        case 'jwt-decoder': {
          const token = inputs['JWT Token'] as string;
          const secret = inputs['Secret/Public Key (optional, for verification)'] as string;
          const verify = settings['Verify signature'] as boolean;
          const showExpiry = settings['Show expiration warning'] as boolean;

          const parts = token.split('.');
          if (parts.length !== 3) {
            return { success: false, outputs: [], error: 'Invalid JWT format (expected 3 parts)' };
          }

          const decodePart = (part: string) => {
            let base64 = part.replace(/-/g, '+').replace(/_/g, '/');
            while (base64.length % 4) base64 += '=';
            return JSON.parse(atob(base64));
          };

          const header = decodePart(parts[0]);
          const payload = decodePart(parts[1]);

          let output = `JWT Decoded
====================

Header:
${JSON.stringify(header, null, 2)}

Payload:
${JSON.stringify(payload, null, 2)}`;

          if (showExpiry && payload.exp) {
            const expDate = new Date(payload.exp * 1000);
            const now = new Date();
            const expired = expDate < now;
            output += `\n\nExpiration: ${expDate.toISOString()} (${expired ? 'EXPIRED' : 'Valid'})`;
          }

          if (verify && secret) {
            try {
              const encoder = new TextEncoder();
              const key = await crypto.subtle.importKey(
                'raw',
                encoder.encode(secret),
                { name: 'HMAC', hash: 'SHA-256' },
                false,
                ['verify']
              );
              const signature = parts[2].replace(/-/g, '+').replace(/_/g, '/');
              while (signature.length % 4) signature += '=';
              const sigBytes = new Uint8Array(atob(signature).split('').map(c => c.charCodeAt(0)));
              const data = encoder.encode(`${parts[0]}.${parts[1]}`);
              const valid = await crypto.subtle.verify('HMAC', key, sigBytes, data);
              output += `\n\nSignature: ${valid ? 'VALID ✓' : 'INVALID ✗'}`;
            } catch (e) {
              output += `\n\nSignature verification failed: ${e instanceof Error ? e.message : 'Unsupported algorithm'}`;
            }
          }

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'Decoded JWT', data: output },
            ],
          };
        }

        case 'regex-tester': {
          const pattern = inputs['Regular Expression'] as string;
          const testString = inputs['Test String'] as string;
          const flags = inputs['Flags'] as string;
          const replacement = inputs['Replacement (for substitution)'] as string;

          let regex: RegExp;
          try {
            regex = new RegExp(pattern, flags);
          } catch (e) {
            return { success: false, outputs: [], error: `Invalid regex: ${e instanceof Error ? e.message : 'Unknown error'}` };
          }

          const matches = [...testString.matchAll(regex)];
          const matchResults = matches.map((m, i) => ({
            index: i + 1,
            match: m[0],
            position: m.index,
            groups: m.groups ? Object.entries(m.groups) : m.slice(1).map((g, i) => [`$${i + 1}`, g]),
          }));

          let output = `Regex Test Results
===================
Pattern: /${pattern}/${flags}
Test String: ${testString.length > 100 ? testString.substring(0, 100) + '...' : testString}

Matches Found: ${matches.length}

`;

          if (matches.length > 0) {
            matchResults.forEach(m => {
              output += `Match ${m.index}: "${m.match}" at position ${m.position}\n`;
              if (m.groups.length > 0) {
                m.groups.forEach(([name, value]) => {
                  output += `  ${name}: "${value}"\n`;
                });
              }
            });

            if (replacement) {
              const replaced = testString.replace(regex, replacement);
              output += `\nSubstitution Result:\n${replaced}`;
            }
          } else {
            output += 'No matches found.\n';
          }

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'Regex Results', data: output },
            ],
          };
        }

        default:
          return { success: false, outputs: [], error: `Unknown native tool: ${toolId}` };
      }
    } catch (error) {
      return { success: false, outputs: [], error: error instanceof Error ? error.message : 'Processing failed' };
    }
  };
}

function generateTreeView(obj: any, prefix: string, isLast: boolean): string {
  if (obj === null) return `${prefix}${isLast ? '└── ' : '├── '}null\n`;
  if (typeof obj !== 'object') return `${prefix}${isLast ? '└── ' : '├── '}${JSON.stringify(obj)}\n`;

  const entries = Object.entries(obj);
  if (entries.length === 0) return `${prefix}${isLast ? '└── ' : '├── '}{}\n`;

  let result = `${prefix}${isLast ? '└── ' : '├── '}{${entries.length} keys}\n`;
  const newPrefix = prefix + (isLast ? '    ' : '│   ');

  entries.forEach(([key, value], i) => {
    const last = i === entries.length - 1;
    result += `${newPrefix}${last ? '└── ' : '├── '}"${key}": `;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      result += generateTreeView(value, newPrefix, last);
    } else if (Array.isArray(value)) {
      result += `[${value.length} items]\n`;
      value.forEach((v, j) => {
        const vLast = j === value.length - 1;
        if (typeof v === 'object' && v !== null) {
          result += generateTreeView(v, newPrefix + (vLast ? '    ' : '│   '), vLast);
        } else {
          result += `${newPrefix}${vLast ? '    └── ' : '    ├── '}${JSON.stringify(v)}\n`;
        }
      });
    } else {
      result += `${JSON.stringify(value)}\n`;
    }
  });

  return result;
}