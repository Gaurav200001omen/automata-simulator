import React from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';

export default function ControlBar({
  inputString,
  onInputChange,
  isPlaying,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  stepIndex,
  totalSteps,
  accepted,
  error,
}) {
  const isFinished = stepIndex === totalSteps - 1 && totalSteps > 0;

  return (
    <div className="bg-slate-900 border-t border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
      {/* Input String Box */}
      <div className="flex items-center gap-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Input String
        </label>
        <input
          type="text"
          value={inputString}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="e.g. 1001"
          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-white w-44 focus:outline-none focus:border-sky-500"
        />

        {/* Visual Tape Progress */}
        <div className="hidden md:flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 font-mono text-sm">
          {inputString.length === 0 ? (
            <span className="text-slate-500 text-xs">ε (empty)</span>
          ) : (
            inputString.split('').map((ch, idx) => {
              const isCurrent = idx === stepIndex - 1;
              const isConsumed = idx < stepIndex;
              return (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded ${
                    isCurrent
                      ? 'bg-sky-500 text-slate-950 font-bold'
                      : isConsumed
                      ? 'text-slate-500'
                      : 'text-slate-200'
                  }`}
                >
                  {ch}
                </span>
              );
            })
          )}
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onReset}
          title="Reset"
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={onStepBack}
          disabled={stepIndex <= 0}
          title="Step Back"
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition"
        >
          <SkipBack className="w-4 h-4" />
        </button>
        <button
          onClick={onTogglePlay}
          disabled={!!error}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-semibold text-sm transition"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isPlaying ? 'Pause' : 'Run'}
        </button>
        <button
          onClick={onStepForward}
          disabled={stepIndex >= totalSteps - 1}
          title="Step Forward"
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Status Badge */}
      <div className="flex items-center gap-2 min-w-[140px] justify-end">
        {error ? (
          <span className="text-xs font-medium text-amber-400">{error}</span>
        ) : isFinished ? (
          accepted ? (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" /> ACCEPTED
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
              <XCircle className="w-4 h-4" /> REJECTED
            </span>
          )
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Step {stepIndex} / {Math.max(0, totalSteps - 1)}
          </span>
        )}
      </div>
    </div>
  );
}