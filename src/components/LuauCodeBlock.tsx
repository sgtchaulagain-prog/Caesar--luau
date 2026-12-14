import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface LuauCodeBlockProps {
  code: string;
  filename: string;
}

const LUAU_KEYWORDS = new Set([
  'local',
  'function',
  'end',
  'if',
  'then',
  'elseif',
  'else',
  'for',
  'do',
  'return',
  'and',
  'or',
  'not',
]);

const LUAU_BUILTINS = new Set([
  'string',
  'table',
  'math',
  'game',
  'require',
  'print',
  'assert',
  'byte',
  'char',
  'create',
  'concat',
  'round',
  'GetService',
  'WaitForChild',
  'ReplicatedStorage',
  'CaesarCipher',
]);

const LUAU_TYPES = new Set(['string', 'number', 'boolean']);

interface Token {
  text: string;
  className: string;
}

function tokenizeLine(line: string, inBlockComment: boolean): { tokens: Token[]; nextInBlock: boolean } {
  const tokens: Token[] = [];
  let i = 0;

  if (inBlockComment) {
    const closeIdx = line.indexOf(']]');
    if (closeIdx === -1) {
      return {
        tokens: [{ text: line, className: 'text-slate-400 italic' }],
        nextInBlock: true,
      };
    }
    const commentPart = line.slice(0, closeIdx + 2);
    tokens.push({ text: commentPart, className: 'text-slate-400 italic' });
    i = closeIdx + 2;
  }

  let blockState = false;

  while (i < line.length) {
    if (line.slice(i, i + 4) === '--[[') {
      const rest = line.slice(i);
      const closeIdx = rest.indexOf(']]', 4);
      if (closeIdx === -1) {
        tokens.push({ text: rest, className: 'text-slate-400 italic' });
        blockState = true;
        break;
      }
      tokens.push({ text: rest.slice(0, closeIdx + 2), className: 'text-slate-400 italic' });
      i += closeIdx + 2;
      continue;
    }

    if (line.slice(i, i + 2) === '--') {
      tokens.push({ text: line.slice(i), className: 'text-slate-400 italic' });
      break;
    }

    if (line[i] === '"') {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === '"') {
          j += 1;
          break;
        }
        j += 1;
      }
      tokens.push({ text: line.slice(i, j), className: 'text-emerald-300' });
      i = j;
      continue;
    }

    if (/\d/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /\d/.test(line[j])) {
        j += 1;
      }
      tokens.push({ text: line.slice(i, j), className: 'text-amber-300' });
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) {
        j += 1;
      }
      const word = line.slice(i, j);
      const prevNonSpace = line.slice(0, i).trimEnd();
      const isTypeAnnotation = prevNonSpace.endsWith(':') && LUAU_TYPES.has(word);

      if (LUAU_KEYWORDS.has(word)) {
        tokens.push({ text: word, className: 'text-sky-400 font-medium' });
      } else if (isTypeAnnotation) {
        tokens.push({ text: word, className: 'text-cyan-300' });
      } else if (LUAU_BUILTINS.has(word)) {
        tokens.push({ text: word, className: 'text-indigo-300' });
      } else {
        tokens.push({ text: word, className: 'text-slate-100' });
      }
      i = j;
      continue;
    }

    tokens.push({ text: line[i], className: 'text-slate-300' });
    i += 1;
  }

  return { tokens, nextInBlock: blockState };
}

export const LuauCodeBlock: React.FC<LuauCodeBlockProps> = ({ code, filename }) => {
  const [copied, setCopied] = useState(false);

  const highlightedLines = useMemo(() => {
    const rawLines = code.split('\n');
    let inBlock = false;
    return rawLines.map((line) => {
      const { tokens, nextInBlock } = tokenizeLine(line, inBlock);
      inBlock = nextInBlock;
      return tokens;
    });
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-800 bg-slate-900">
        <span className="font-mono text-xs text-slate-300 truncate">{filename}</span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[520px] overflow-y-auto p-4 font-mono text-[13px] leading-6">
        <table className="w-full border-collapse">
          <tbody>
            {highlightedLines.map((tokens, idx) => (
              <tr key={idx} className="hover:bg-slate-900/60">
                <td className="select-none pr-4 text-right text-slate-600 tabular-nums w-8 align-top">
                  {idx + 1}
                </td>
                <td className="whitespace-pre">
                  {tokens.length === 0 ? (
                    ' '
                  ) : (
                    tokens.map((token, tIdx) => (
                      <span key={tIdx} className={token.className}>
                        {token.text}
                      </span>
                    ))
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
