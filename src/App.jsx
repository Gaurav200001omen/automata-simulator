import React, { useEffect, useMemo, useState } from 'react';
import {
  MousePointer2,
  PlusCircle,
  GitBranch,
  CheckCircle,
  PlayCircle,
  Trash2,
  Eraser,
  Download,
} from 'lucide-react';
import Canvas from './components/Canvas';
import ControlBar from './components/ControlBar';
import Sidebar from './components/Sidebar';
import TapeView from './components/TapeView';
import { PRESETS } from './engine/presets';
import { detectMachineType, simulateAutomaton } from './engine/dfa';
import { convertNfaToDfa, minimizeDfa } from './engine/conversions';

const TOOLS = [
  { id: 'select', label: 'Select / Drag', icon: MousePointer2 },
  { id: 'addState', label: 'Add State', icon: PlusCircle },
  { id: 'addTransition', label: 'Add Edge', icon: GitBranch },
  { id: 'toggleAccept', label: 'Accept State', icon: CheckCircle },
  { id: 'setStart', label: 'Start State', icon: PlayCircle },
  { id: 'delete', label: 'Delete', icon: Trash2 },
];

export default function App() {
  const [mode, setMode] = useState('fa'); // 'fa' | 'tm'
  const [states, setStates] = useState(PRESETS.endsWith01.states);
  const [transitions, setTransitions] = useState(PRESETS.endsWith01.transitions);
  const [inputString, setInputString] = useState(PRESETS.endsWith01.sampleInput);
  const [batchText, setBatchText] = useState(PRESETS.endsWith01.batchInputs);

  const [tool, setTool] = useState('select');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [algoStatus, setAlgoStatus] = useState('');

  const machineType = useMemo(
    () => detectMachineType(states, transitions),
    [states, transitions]
  );

  const sim = useMemo(
    () => simulateAutomaton(states, transitions, inputString),
    [states, transitions, inputString]
  );

  const currentStep = sim.steps[stepIndex] || { activeStates: [], activeEdges: [] };

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= sim.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIndex((prev) => prev + 1);
    }, 700);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, sim.steps.length]);

  const resetPlayback = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleLoadPreset = (key) => {
    const preset = PRESETS[key];
    if (!preset) return;
    setStates(preset.states);
    setTransitions(preset.transitions);
    setInputString(preset.sampleInput);
    setBatchText(preset.batchInputs);
    setAlgoStatus('');
    resetPlayback();
  };

  const handleAddState = (x, y) => {
    const usedNums = new Set(states.map((s) => parseInt(s.id.replace('q', ''), 10)));
    let num = 0;
    while (usedNums.has(num)) num++;
    const id = `q${num}`;
    setStates((prev) => [
      ...prev,
      { id, label: id, x, y, isStart: prev.length === 0, isAccept: false },
    ]);
    setAlgoStatus('');
    resetPlayback();
  };

  const handleMoveState = (id, x, y) => {
    setStates((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  };

  const handleAddOrUpdateTransition = (from, to, label) => {
    setTransitions((prev) => {
      const existing = prev.find((t) => t.from === from && t.to === to);
      if (existing) {
        const merged = [
          ...new Set([
            ...existing.label.split(',').map((s) => s.trim()),
            ...label.split(',').map((s) => s.trim()),
          ]),
        ].join(', ');
        return prev.map((t) => (t.id === existing.id ? { ...t, label: merged } : t));
      }
      return [...prev, { id: `t_${Date.now()}`, from, to, label }];
    });
    setAlgoStatus('');
    resetPlayback();
  };

  const handleToggleAccept = (id) => {
    setStates((prev) => prev.map((s) => (s.id === id ? { ...s, isAccept: !s.isAccept } : s)));
    setAlgoStatus('');
    resetPlayback();
  };

  const handleSetStart = (id) => {
    setStates((prev) => prev.map((s) => ({ ...s, isStart: s.id === id })));
    setAlgoStatus('');
    resetPlayback();
  };

  const handleDeleteState = (id) => {
    setStates((prev) => prev.filter((s) => s.id !== id));
    setTransitions((prev) => prev.filter((t) => t.from !== id && t.to !== id));
    setAlgoStatus('');
    resetPlayback();
  };

  const handleDeleteTransition = (id) => {
    setTransitions((prev) => prev.filter((t) => t.id !== id));
    setAlgoStatus('');
    resetPlayback();
  };

  const handleEditTransition = (id, newLabel) => {
    setTransitions((prev) => prev.map((t) => (t.id === id ? { ...t, label: newLabel } : t)));
    setAlgoStatus('');
    resetPlayback();
  };

  const handleClearCanvas = () => {
    setStates([]);
    setTransitions([]);
    setAlgoStatus('');
    resetPlayback();
  };

  const handleExportJson = () => {
    const data = JSON.stringify({ machineType, states, transitions }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automaton-${machineType.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConvertToDfa = () => {
    const res = convertNfaToDfa(states, transitions);
    if (res.error) {
      setAlgoStatus(res.error);
      return;
    }
    setStates(res.states);
    setTransitions(res.transitions);
    setAlgoStatus(res.message);
    resetPlayback();
  };

  const handleMinimizeDfa = () => {
    const res = minimizeDfa(states, transitions);
    if (res.error) {
      setAlgoStatus(res.error);
      return;
    }
    setStates(res.states);
    setTransitions(res.transitions);
    setAlgoStatus(res.message);
    resetPlayback();
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      {/* Header & Mode Switcher */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-500/40 flex items-center justify-center font-mono font-bold text-sky-400">
              δ
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">Automata Studio</h1>
              <p className="text-[11px] text-slate-400">DFA / NFA / ε-NFA & Turing Machine</p>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setMode('fa')}
              className={`px-3 py-1 rounded-md transition ${
                mode === 'fa' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Finite Automata
            </button>
            <button
              onClick={() => setMode('tm')}
              className={`px-3 py-1 rounded-md transition ${
                mode === 'tm' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Turing Machine
            </button>
          </div>
        </div>

        {/* Drawing Tools (Finite Automata Mode Only) */}
        {mode === 'fa' && (
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {TOOLS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTool(id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                  tool === id
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{label}</span>
              </button>
            ))}
            <div className="w-px h-5 bg-slate-800 mx-1" />
            <button
              onClick={handleExportJson}
              title="Export JSON"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-400 hover:bg-emerald-500/10 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Export</span>
            </button>
            <button
              onClick={handleClearCanvas}
              title="Clear Canvas"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Clear</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Workspace */}
      {mode === 'tm' ? (
        <TapeView />
      ) : (
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            <Canvas
              states={states}
              transitions={transitions}
              tool={tool}
              activeStates={currentStep.activeStates}
              activeEdges={currentStep.activeEdges}
              onAddState={handleAddState}
              onMoveState={handleMoveState}
              onAddOrUpdateTransition={handleAddOrUpdateTransition}
              onToggleAccept={handleToggleAccept}
              onSetStart={handleSetStart}
              onDeleteState={handleDeleteState}
              onDeleteTransition={handleDeleteTransition}
              onEditTransition={handleEditTransition}
            />
            <ControlBar
              inputString={inputString}
              onInputChange={(val) => {
                setInputString(val);
                resetPlayback();
              }}
              isPlaying={isPlaying}
              onTogglePlay={() => {
                if (stepIndex >= sim.steps.length - 1) setStepIndex(0);
                setIsPlaying((p) => !p);
              }}
              onStepBack={() => {
                setIsPlaying(false);
                setStepIndex((prev) => Math.max(0, prev - 1));
              }}
              onStepForward={() => {
                setIsPlaying(false);
                setStepIndex((prev) => Math.min(sim.steps.length - 1, prev + 1));
              }}
              onReset={resetPlayback}
              stepIndex={stepIndex}
              totalSteps={sim.steps.length}
              accepted={sim.accepted}
              error={sim.error}
            />
          </div>

          <Sidebar
            states={states}
            transitions={transitions}
            machineType={machineType}
            batchText={batchText}
            onBatchTextChange={setBatchText}
            onLoadPreset={handleLoadPreset}
            onConvertToDfa={handleConvertToDfa}
            onMinimizeDfa={handleMinimizeDfa}
            algoStatus={algoStatus}
          />
        </div>
      )}
    </div>
  );
}