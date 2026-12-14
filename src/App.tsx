/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Check, Copy, Minus, Plus } from 'lucide-react';
import { LuauCodeBlock } from './components/LuauCodeBlock';
import { ShiftInspector } from './components/ShiftInspector';
import {
  CipherAlphabetMode,
  CipherOperation,
  getEffectiveModShift,
  runCaesarCipher,
} from './lib/caesar';
import { generateLuauScript, LuauScriptKind } from './lib/luauGenerator';

export default function App() {
  const [operation, setOperation] = useState<CipherOperation>('encrypt');
  const [shiftKey, setShiftKey] = useState<number>(7);
  const [shiftInput, setShiftInput] = useState<string>('7');
  const [alphabetMode, setAlphabetMode] = useState<CipherAlphabetMode>('letters');
  const [inputText, setInputText] = useState<string>('Meet at the Secret Vault at 09:00!');

  const [scriptKind, setScriptKind] = useState<LuauScriptKind>('module');
  const [strictTypes, setStrictTypes] = useState<boolean>(true);
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);
  const [copiedHeaderScript, setCopiedHeaderScript] = useState<boolean>(false);

  const cipherResult = useMemo(
    () => runCaesarCipher(inputText, shiftKey, operation, alphabetMode),
    [inputText, shiftKey, operation, alphabetMode]
  );

  const effectiveModShift = useMemo(
    () => getEffectiveModShift(shiftKey, alphabetMode),
    [shiftKey, alphabetMode]
  );

  const luauCode = useMemo(
    () =>
      generateLuauScript({
        kind: scriptKind,
        mode: alphabetMode,
        strictTypes,
        sampleText: inputText,
        shiftKey,
      }),
    [scriptKind, alphabetMode, strictTypes, inputText, shiftKey]
  );

  const scriptFilename =
    scriptKind === 'module'
      ? 'CaesarCipher.luau'
      : scriptKind === 'standalone'
        ? 'CaesarCipherStandalone.luau'
        : 'CaesarCipherUsage.luau';

  const updateShift = (nextShift: number) => {
    const clamped = Number.isFinite(nextShift) ? Math.trunc(nextShift) : 0;
    setShiftKey(clamped);
    setShiftInput(String(clamped));
  };

  const handleShiftInputChange = (raw: string) => {
    setShiftInput(raw);
    if (raw === '' || raw === '-') return;
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      setShiftKey(parsed);
    }
  };

  const handleShiftInputBlur = () => {
    if (shiftInput === '' || shiftInput === '-') {
      setShiftInput(String(shiftKey));
    }
  };

  const handleSwap = () => {
    setInputText(cipherResult.output);
    setOperation((prev) => (prev === 'encrypt' ? 'decrypt' : 'encrypt'));
  };

  const handleCopyOutput = async () => {
    if (!cipherResult.output) return;
    try {
      await navigator.clipboard.writeText(cipherResult.output);
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // Clipboard write unavailable
    }
  };

  const handleHeaderCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(luauCode);
      setCopiedHeaderScript(true);
      window.setTimeout(() => setCopiedHeaderScript(false), 1800);
    } catch {
      // Clipboard write unavailable
    }
  };

  const modulusLabel = alphabetMode === 'ascii' ? 95 : 26;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#cipher-tester"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Caesar Luau
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#cipher-tester"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Cipher Tester
            </a>
            <a
              href="#luau-script"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Luau Script
            </a>
            <a
              href="#shift-reference"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Shift Reference
            </a>
          </nav>

          <button
            type="button"
            onClick={handleHeaderCopyScript}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedHeaderScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedHeaderScript ? 'Script Copied' : 'Copy Luau Script'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Roblox Luau Caesar Cipher
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Encrypt and decrypt text with any custom shift key, then copy the matching Luau script straight into Roblox Studio.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section
            id="cipher-tester"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900">Live Cipher Tester</h2>
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg shrink-0">
                <button
                  type="button"
                  onClick={() => setOperation('encrypt')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    operation === 'encrypt'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Encrypt
                </button>
                <button
                  type="button"
                  onClick={() => setOperation('decrypt')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    operation === 'decrypt'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Decrypt
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="shift-key-input" className="text-sm font-medium text-slate-700">
                  Custom Shift Key
                </label>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  Effective: +{effectiveModShift} mod {modulusLabel}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white shrink-0">
                  <button
                    type="button"
                    aria-label="Decrease shift key"
                    onClick={() => updateShift(shiftKey - 1)}
                    className="p-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="shift-key-input"
                    type="text"
                    inputMode="numeric"
                    value={shiftInput}
                    onChange={(e) => handleShiftInputChange(e.target.value)}
                    onBlur={handleShiftInputBlur}
                    className="w-16 text-center font-mono text-sm font-medium text-slate-900 tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase shift key"
                    onClick={() => updateShift(shiftKey + 1)}
                    className="p-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <input
                  type="range"
                  aria-label="Shift key slider"
                  min={-25}
                  max={25}
                  value={Math.max(-25, Math.min(25, shiftKey))}
                  onChange={(e) => updateShift(Number(e.target.value))}
                  className="flex-1 accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-700">Character Scope</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setAlphabetMode('letters')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    alphabetMode === 'letters'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Letters (A–Z)
                </button>
                <button
                  type="button"
                  onClick={() => setAlphabetMode('alphanumeric')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    alphabetMode === 'alphanumeric'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Alphanumeric
                </button>
                <button
                  type="button"
                  onClick={() => setAlphabetMode('ascii')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    alphabetMode === 'ascii'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Full ASCII
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="cipher-input" className="text-sm font-medium text-slate-700">
                  {operation === 'encrypt' ? 'Plain Text' : 'Cipher Text'}
                </label>
                <button
                  type="button"
                  onClick={() => setInputText('')}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <textarea
                id="cipher-input"
                rows={4}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  operation === 'encrypt'
                    ? 'Enter text to encrypt...'
                    : 'Paste cipher text to decrypt...'
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-y"
              />
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>Swap Output to Input</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-700">
                  {operation === 'encrypt' ? 'Encrypted Output' : 'Decrypted Output'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyOutput}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {copiedOutput ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedOutput ? 'Copied' : 'Copy Output'}</span>
                </button>
              </div>
              <div className="min-h-[104px] rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 whitespace-pre-wrap break-words">
                {cipherResult.output || (
                  <span className="text-slate-400">Output will appear here...</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span>{inputText.length} characters</span>
                <span aria-hidden="true">·</span>
                <span>{cipherResult.shiftedCount} shifted</span>
                <span aria-hidden="true">·</span>
                <span>{cipherResult.preservedCount} unchanged</span>
              </div>
            </div>
          </section>

          <section
            id="luau-script"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Roblox Luau Script</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Automatically updates to match your character scope and shift key.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={strictTypes}
                  onChange={(e) => setStrictTypes(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Use --!strict types</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setScriptKind('module')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scriptKind === 'module'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ModuleScript
              </button>
              <button
                type="button"
                onClick={() => setScriptKind('standalone')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scriptKind === 'standalone'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Standalone Script
              </button>
              <button
                type="button"
                onClick={() => setScriptKind('usage')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scriptKind === 'usage'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Usage Example
              </button>
            </div>

            <LuauCodeBlock code={luauCode} filename={scriptFilename} />

            <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-slate-900 block mb-0.5">
                  1. Create ModuleScript
                </span>
                Insert a <span className="font-mono text-slate-800">ModuleScript</span> inside{' '}
                <span className="font-mono text-slate-800">ReplicatedStorage</span> named{' '}
                <span className="font-mono text-slate-800">CaesarCipher</span>.
              </div>
              <div>
                <span className="font-semibold text-slate-900 block mb-0.5">
                  2. Paste the Luau Code
                </span>
                Replace the default return table with the generated{' '}
                <span className="font-mono text-slate-800">ModuleScript</span> code above.
              </div>
              <div>
                <span className="font-semibold text-slate-900 block mb-0.5">
                  3. Call Encrypt &amp; Decrypt
                </span>
                Use <span className="font-mono text-slate-800">CaesarCipher.Encrypt(text, key)</span>{' '}
                and <span className="font-mono text-slate-800">Decrypt(cipher, key)</span> anywhere.
              </div>
            </div>
          </section>
        </div>

        <ShiftInspector
          inputText={inputText}
          shiftKey={shiftKey}
          operation={operation}
          alphabetMode={alphabetMode}
          onApplyShift={(shift) => {
            updateShift(shift);
            setOperation('decrypt');
          }}
        />
      </main>
    </div>
  );
}
