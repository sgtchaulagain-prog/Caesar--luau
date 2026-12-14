import React, { useMemo, useState } from 'react';
import {
  CipherAlphabetMode,
  CipherOperation,
  generateBruteForceCandidates,
  getAlphabetMapping,
  getDigitMapping,
} from '../lib/caesar';

interface ShiftInspectorProps {
  inputText: string;
  shiftKey: number;
  operation: CipherOperation;
  alphabetMode: CipherAlphabetMode;
  onApplyShift: (shift: number) => void;
}

export const ShiftInspector: React.FC<ShiftInspectorProps> = ({
  inputText,
  shiftKey,
  operation,
  alphabetMode,
  onApplyShift,
}) => {
  const [activeTab, setActiveTab] = useState<'map' | 'bruteforce'>('map');
  const [searchFilter, setSearchFilter] = useState('');

  const letterMap = useMemo(() => getAlphabetMapping(shiftKey, operation), [shiftKey, operation]);
  const digitMap = useMemo(() => getDigitMapping(shiftKey, operation), [shiftKey, operation]);

  const candidates = useMemo(() => {
    const source = inputText.trim() ? inputText : 'Khoor Uroor!';
    return generateBruteForceCandidates(source, alphabetMode);
  }, [inputText, alphabetMode]);

  const filteredCandidates = useMemo(() => {
    const query = searchFilter.trim().toLowerCase();
    if (!query) return candidates;
    return candidates.filter(
      (item) =>
        item.decrypted.toLowerCase().includes(query) ||
        String(item.shift).includes(query)
    );
  }, [candidates, searchFilter]);

  return (
    <section
      id="shift-reference"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Shift Mapping &amp; Key Finder
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Inspect how each character transforms or test all shifts on unknown cipher text.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'map'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Character Map
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bruteforce')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'bruteforce'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Shifts ({alphabetMode === 'ascii' ? '94' : '25'})
          </button>
        </div>
      </div>

      {activeTab === 'map' ? (
        <div className="pt-5 space-y-5">
          {alphabetMode === 'ascii' ? (
            <p className="text-sm text-slate-600">
              Printable ASCII mode shifts all 95 characters from space (32) through tilde (126). Below is the A–Z subset for quick reference.
            </p>
          ) : null}

          <div className="grid grid-cols-6 sm:grid-cols-13 gap-2">
            {letterMap.map((pair) => (
              <div
                key={pair.plain}
                className="flex flex-col items-center justify-center py-2 px-1 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs tabular-nums"
              >
                <span className="text-slate-500">{pair.plain}</span>
                <span className="text-slate-300 text-[10px] leading-none my-1">↓</span>
                <span className="font-semibold text-blue-600">{pair.cipher}</span>
              </div>
            ))}
          </div>

          {alphabetMode === 'alphanumeric' ? (
            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">
                Digits (mod 10)
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {digitMap.map((pair) => (
                  <div
                    key={pair.plain}
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs tabular-nums"
                  >
                    <span className="text-slate-500">{pair.plain}</span>
                    <span className="text-slate-300 text-[10px] leading-none my-1">↓</span>
                    <span className="font-semibold text-blue-600">{pair.cipher}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter decrypted candidates..."
              className="w-full sm:w-72 px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <span className="text-xs text-slate-500 tabular-nums">
              Showing {filteredCandidates.length} of {candidates.length} possible keys
            </span>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden max-h-80 overflow-y-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-4 font-medium text-slate-600 w-24">Shift</th>
                  <th className="py-2.5 px-4 font-medium text-slate-600">Decrypted Preview</th>
                  <th className="py-2.5 px-4 font-medium text-slate-600 text-right w-28">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((item) => (
                  <tr key={item.shift} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-700 tabular-nums">
                      +{item.shift}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-900 break-all">
                      {item.decrypted}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onApplyShift(item.shift)}
                        className="px-2.5 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Use Key
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredCandidates.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-sm text-slate-500">
                      No shifts matched your filter.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
