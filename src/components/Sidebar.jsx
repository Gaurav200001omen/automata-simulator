import React, { useState } from 'react';
import { Sparkles, Minimize2 } from 'lucide-react';
import { getAlphabet, parseSymbols, simulateAutomaton } from '../engine/dfa';
import { PRESETS } from '../engine/presets';

export default function Sidebar({
  states,
  transitions,
  machineType,
  batchText,
  onBatchTextChange,
  onLoadPreset,
  onConvertToDfa,
  onMinimizeDfa,
  algoStatus,
}) {
  const [tab, setTab] = useState('definition');
  const alphabet = getAlphabet(transitions);
  const startState = states.find((s) => s.isStart);
  const acceptStates = states.filter((s) => s.isAccept);

  const batchResults = batchText.split('\n').map((line) => {
    const str = line.trim();
    const res = simulateAutomaton(states, transitions, str);
    return { str, accepted: res.accepted, error: res.error };
  });

  const getTargets = (stateId, sym) => {
    const targets = transitions
      .filter((t) => t.from === stateId && parseSymbols(t.label).includes(sym))
      .map((t) => t.to);
    return targets.length > 0 ? targets.join(', ') : '∅';
  };

  return (
    <aside className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col overflow-hidden">
      {/* Preset Selector & Formal Conversions */}
      <div className="p-3 border-b border-slate-800 space-y-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Load Preset Example
          </label>
          <select
            onChange={(e) => onLoadPreset(e.target.value)}
            defaultValue="endsWith01"
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
          >
            {Object.entries(PRESETS).map(([key, preset]) => (
              <option key={key} value={key}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>

        {/* Phase 2: Formal Conversions */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Formal Conversions
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onConvertToDfa}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-300 text-xs font-semibold transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              NFA → DFA
            </button>
            <button
              onClick={onMinimizeDfa}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Minimize
            </button>
          </div>
          {algoStatus && (
            <p className="mt-2 text-[11px] px-2.5 py-1.5 rounded-md bg-slate-950 border border-slate-800 text-sky-300">
              {algoStatus}
            </p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 text-xs font-semibold">
        <button
          onClick={() => setTab('definition')}
          className={`flex-1 py-2.5 transition ${
            tab === 'definition'
              ? 'text-sky-400 border-b-2 border-sky-400 bg-slate-800/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          5-Tuple & Table
        </button>
        <button
          onClick={() => setTab('batch')}
          className={`flex-1 py-2.5 transition ${
            tab === 'batch'
              ? 'text-sky-400 border-b-2 border-sky-400 bg-slate-800/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Batch Tester
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {tab === 'definition' ? (
          <>
            {/* Formal 5-Tuple */}
            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-center pb-1.5 border-b border-slate-800">
                <span className="text-slate-400 font-sans font-semibold">Formal Definition</span>
                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold">
                  {machineType}
                </span>
              </div>
              <p className="text-slate-300">
                <span className="text-sky-400">Q</span> = {'{'} {states.map((s) => s.label).join(', ')} {'}'}
              </p>
              <p className="text-slate-300">
                <span className="text-sky-400">Σ</span> = {'{'} {alphabet.join(', ') || '∅'} {'}'}
              </p>
              <p className="text-slate-300">
                <span className="text-sky-400">q₀</span> = {startState ? startState.label : 'None'}
              </p>
              <p className="text-slate-300">
                <span className="text-sky-400">F</span> = {'{'} {acceptStates.map((s) => s.label).join(', ') || '∅'} {'}'}
              </p>
            </div>

            {/* Transition Table */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Transition Table (δ)
              </h3>
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-xs font-mono text-left">
                  <thead className="bg-slate-950 text-slate-400">
                    <tr>
                      <th className="px-2.5 py-2 border-b border-slate-800">State</th>
                      {alphabet.map((sym) => (
                        <th key={sym} className="px-2.5 py-2 border-b border-slate-800">
                          {sym}
                        </th>
                      ))}
                      {machineType === 'ε-NFA' && (
                        <th className="px-2.5 py-2 border-b border-slate-800 text-amber-400">ε</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                    {states.map((s) => (
                      <tr key={s.id}>
                        <td className="px-2.5 py-1.5 text-slate-200 font-semibold">
                          {s.isStart ? '→' : ''}
                          {s.isAccept ? '*' : ''}
                          {s.label}
                        </td>
                        {alphabet.map((sym) => (
                          <td key={sym} className="px-2.5 py-1.5 text-slate-300">
                            {getTargets(s.id, sym)}
                          </td>
                        ))}
                        {machineType === 'ε-NFA' && (
                          <td className="px-2.5 py-1.5 text-amber-300">
                            {getTargets(s.id, 'ε')}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          /* Batch Tester */
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Enter one test string per line (blank line = ε):
            </p>
            <textarea
              rows={5}
              value={batchText}
              onChange={(e) => onBatchTextChange(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
            />
            <div className="space-y-1.5">
              {batchResults.map((r, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono"
                >
                  <span className="text-slate-200">{r.str || 'ε'}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      r.accepted
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {r.accepted ? 'ACCEPT' : 'REJECT'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}