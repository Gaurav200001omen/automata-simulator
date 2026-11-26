import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { TM_PRESETS, simulateTuringMachine } from '../engine/turingMachine';

export default function TapeView() {
  const [presetKey, setPresetKey] = useState('binaryIncrement');
  const preset = TM_PRESETS[presetKey];

  const [input, setInput] = useState(preset.sampleInput);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = useMemo(
    () => simulateTuringMachine(preset, input),
    [preset, input]
  );

  const current = steps[stepIndex] || steps[0];

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStepIndex((p) => p + 1), 500);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length]);

  const handlePresetChange = (key) => {
    setPresetKey(key);
    setInput(TM_PRESETS[key].sampleInput);
    setStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 p-6 overflow-y-auto gap-6">
      {/* Top Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Turing Machine Preset
            </label>
            <select
              value={presetKey}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {Object.entries(TM_PRESETS).map(([k, p]) => (
                <option key={k} value={k}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Tape Input
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setStepIndex(0);
                setIsPlaying(false);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white w-48 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        {/* Playback */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(0);
            }}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.max(0, p - 1));
            }}
            disabled={stepIndex <= 0}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              if (stepIndex >= steps.length - 1) setStepIndex(0);
              setIsPlaying((p) => !p);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? 'Pause' : 'Run'}
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.min(steps.length - 1, p + 1));
            }}
            disabled={stepIndex >= steps.length - 1}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Animated Tape Display */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center gap-4">
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300">
            State: <strong className="text-sky-400">{current.state}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300">
            Step: {stepIndex} / {steps.length - 1}
          </span>
          <span
            className={`px-2.5 py-1 rounded font-semibold uppercase ${
              current.status === 'accepted'
                ? 'bg-emerald-500/20 text-emerald-300'
                : current.status === 'rejected'
                ? 'bg-rose-500/20 text-rose-300'
                : 'bg-sky-500/20 text-sky-300'
            }`}
          >
            {current.status}
          </span>
        </div>

        {/* Tape Cells */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-4 px-2">
          {current.tape.map((cell, idx) => {
            const isHead = idx === current.head;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div
                  className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center font-mono text-lg font-bold transition-all ${
                    isHead
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 scale-110 shadow-lg shadow-sky-500/20'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {cell}
                </div>
                <span className="text-[10px] font-mono text-sky-400 h-4">
                  {isHead ? '▲' : ''}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-xs font-mono text-slate-400">{current.rule}</p>
      </div>

      {/* Transition Rules Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Transition Rules — {preset.description}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 font-mono text-xs">
          {preset.transitions.map((t, i) => (
            <div
              key={i}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300"
            >
              δ({t.from}, <span className="text-amber-300">{t.read}</span>) → ({t.to},{' '}
              <span className="text-emerald-300">{t.write}</span>,{' '}
              <span className="text-sky-400">{t.move}</span>)
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}