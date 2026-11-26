import React, { useRef, useState } from 'react';
import { normalizeLabel } from '../engine/dfa';

const NODE_RADIUS = 26;

export default function Canvas({
  states,
  transitions,
  tool,
  activeStates,
  activeEdges,
  onAddState,
  onMoveState,
  onAddOrUpdateTransition,
  onToggleAccept,
  onSetStart,
  onDeleteState,
  onDeleteTransition,
  onEditTransition,
}) {
  const svgRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [pendingFrom, setPendingFrom] = useState(null);

  const getSvgCoords = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    return {
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
    };
  };

  const handleCanvasClick = (e) => {
    if (e.target !== svgRef.current) return;
    setPendingFrom(null);
    if (tool === 'addState') {
      const { x, y } = getSvgCoords(e);
      onAddState(x, y);
    }
  };

  const handleStateMouseDown = (e, state) => {
    e.stopPropagation();
    if (tool === 'select') {
      setDraggingId(state.id);
    }
  };

  const handleStateClick = (e, state) => {
    e.stopPropagation();
    if (tool === 'toggleAccept') {
      onToggleAccept(state.id);
    } else if (tool === 'setStart') {
      onSetStart(state.id);
    } else if (tool === 'delete') {
      onDeleteState(state.id);
    } else if (tool === 'addTransition') {
      if (!pendingFrom) {
        setPendingFrom(state.id);
      } else {
        const raw = window.prompt(
          `Transition symbols from ${pendingFrom} to ${state.id} (comma-separated, type "eps" for ε):`,
          '0'
        );
        if (raw && raw.trim()) {
          const clean = normalizeLabel(raw);
          if (clean) onAddOrUpdateTransition(pendingFrom, state.id, clean);
        }
        setPendingFrom(null);
      }
    }
  };

  const handleMouseMove = (e) => {
    if (!draggingId) return;
    const { x, y } = getSvgCoords(e);
    onMoveState(draggingId, Math.max(40, x), Math.max(40, y));
  };

  const handleMouseUp = () => {
    setDraggingId(null);
  };

  const handleEdgeClick = (e, t) => {
    e.stopPropagation();
    if (tool === 'delete') {
      onDeleteTransition(t.id);
    } else if (tool === 'select') {
      const raw = window.prompt(
        `Edit transition symbols (${t.from} → ${t.to}):`,
        t.label
      );
      if (raw !== null) {
        const clean = normalizeLabel(raw);
        if (clean) onEditTransition(t.id, clean);
        else onDeleteTransition(t.id);
      }
    }
  };

  const stateMap = Object.fromEntries(states.map((s) => [s.id, s]));

  const renderEdge = (t) => {
    const from = stateMap[t.from];
    const to = stateMap[t.to];
    if (!from || !to) return null;

    const isActive = activeEdges.includes(t.id);
    const strokeColor = isActive ? '#38bdf8' : '#94a3b8';
    const markerId = isActive ? 'url(#arrow-active)' : 'url(#arrow)';

    // Self-loop
    if (t.from === t.to) {
      const x = from.x;
      const y = from.y;
      const path = `M ${x - 12} ${y - 23} C ${x - 42} ${y - 78}, ${x + 42} ${y - 78}, ${x + 12} ${y - 24}`;
      return (
        <g
          key={t.id}
          onClick={(e) => handleEdgeClick(e, t)}
          className="cursor-pointer group"
        >
          <path d={path} fill="none" stroke="transparent" strokeWidth="14" />
          <path
            d={path}
            fill="none"
            stroke={strokeColor}
            strokeWidth={isActive ? 3 : 2}
            markerEnd={markerId}
            className="transition-colors"
          />
          <rect
            x={x - 18}
            y={y - 77}
            width="36"
            height="20"
            rx="6"
            className="fill-slate-900/90 stroke-slate-700"
          />
          <text
            x={x}
            y={y - 63}
            textAnchor="middle"
            className={`text-xs font-mono select-none ${
              isActive ? 'fill-sky-300 font-bold' : 'fill-slate-200'
            }`}
          >
            {t.label}
          </text>
        </g>
      );
    }

    // Check if reverse edge exists to curve both cleanly
    const hasReverse = transitions.some((other) => other.from === t.to && other.to === t.from);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    // Perpendicular vector for curving
    const px = -uy;
    const py = ux;
    const curveOffset = hasReverse ? 34 : 0;

    const midX = (from.x + to.x) / 2 + px * curveOffset;
    const midY = (from.y + to.y) / 2 + py * curveOffset;

    // Shorten start and end to circle boundary
    const startAngle = Math.atan2(midY - from.y, midX - from.x);
    const endAngle = Math.atan2(midY - to.y, midX - to.x);
    const startX = from.x + Math.cos(startAngle) * NODE_RADIUS;
    const startY = from.y + Math.sin(startAngle) * NODE_RADIUS;
    const endX = to.x + Math.cos(endAngle) * (NODE_RADIUS + 4);
    const endY = to.y + Math.sin(endAngle) * (NODE_RADIUS + 4);

    const path = `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`;
    const labelX = (startX + 2 * midX + endX) / 4;
    const labelY = (startY + 2 * midY + endY) / 4 - 8;

    return (
      <g
        key={t.id}
        onClick={(e) => handleEdgeClick(e, t)}
        className="cursor-pointer"
      >
        <path d={path} fill="none" stroke="transparent" strokeWidth="14" />
        <path
          d={path}
          fill="none"
          stroke={strokeColor}
          strokeWidth={isActive ? 3 : 2}
          markerEnd={markerId}
          className="transition-colors"
        />
        <rect
          x={labelX - Math.max(16, t.label.length * 4.5 + 8)}
          y={labelY - 12}
          width={Math.max(32, t.label.length * 9 + 16)}
          height="20"
          rx="6"
          className="fill-slate-900/90 stroke-slate-700"
        />
        <text
          x={labelX}
          y={labelY + 2}
          textAnchor="middle"
          className={`text-xs font-mono select-none ${
            isActive ? 'fill-sky-300 font-bold' : 'fill-slate-200'
          }`}
        >
          {t.label}
        </text>
      </g>
    );
  };

  return (
    <div className="relative flex-1 bg-slate-950 overflow-hidden select-none">
      {/* Subtle Dot Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {pendingFrom && (
        <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-md bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-medium">
          Adding transition from <strong>{pendingFrom}</strong> — click a target state
        </div>
      )}

      <svg
        ref={svgRef}
        onClick={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`w-full h-full ${
          tool === 'addState' ? 'cursor-crosshair' : 'cursor-default'
        }`}
      >
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
          </marker>
          <marker
            id="arrow-active"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
          </marker>
        </defs>

        {/* Render Transitions */}
        {transitions.map(renderEdge)}

        {/* Render States */}
        {states.map((s) => {
          const isActive = activeStates.includes(s.id);
          const isPending = pendingFrom === s.id;

          return (
            <g
              key={s.id}
              onMouseDown={(e) => handleStateMouseDown(e, s)}
              onClick={(e) => handleStateClick(e, s)}
              className={tool === 'select' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}
            >
              {/* Start Arrow */}
              {s.isStart && (
                <path
                  d={`M ${s.x - 62} ${s.y} L ${s.x - NODE_RADIUS - 5} ${s.y}`}
                  stroke="#34d399"
                  strokeWidth="2.5"
                  markerEnd="url(#arrow)"
                />
              )}

              {/* Glow Ring When Active */}
              {isActive && (
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={NODE_RADIUS + 6}
                  className="fill-sky-400/20 stroke-sky-400 animate-pulse"
                  strokeWidth="2"
                />
              )}

              {/* Main Circle */}
              <circle
                cx={s.x}
                cy={s.y}
                r={NODE_RADIUS}
                className={`transition-colors ${
                  isActive
                    ? 'fill-sky-600 stroke-sky-300'
                    : isPending
                    ? 'fill-indigo-900 stroke-indigo-400'
                    : 'fill-slate-800 stroke-slate-400 hover:stroke-sky-400'
                }`}
                strokeWidth="2.5"
              />

              {/* Inner Accept Circle */}
              {s.isAccept && (
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={NODE_RADIUS - 5}
                  fill="none"
                  className={isActive ? 'stroke-sky-200' : 'stroke-slate-300'}
                  strokeWidth="1.75"
                />
              )}

              {/* State Label */}
              <text
                x={s.x}
                y={s.y + 5}
                textAnchor="middle"
                className="fill-white text-sm font-mono font-semibold pointer-events-none"
              >
                {s.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}