export const EPSILON = 'ε';

export function parseSymbols(label) {
  return label
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.toLowerCase() === 'eps' || s.toLowerCase() === 'epsilon' ? EPSILON : s));
}

export function normalizeLabel(raw) {
  const symbols = [...new Set(parseSymbols(raw))];
  return symbols.join(', ');
}

export function getAlphabet(transitions) {
  const symbols = new Set();
  transitions.forEach((t) => {
    parseSymbols(t.label).forEach((s) => {
      if (s !== EPSILON) symbols.add(s);
    });
  });
  return [...symbols].sort();
}

export function detectMachineType(states, transitions) {
  let hasEpsilon = false;
  let hasNonDeterminism = false;
  const seen = new Set();

  for (const t of transitions) {
    const syms = parseSymbols(t.label);
    for (const s of syms) {
      if (s === EPSILON) {
        hasEpsilon = true;
      } else {
        const key = `${t.from}::${s}`;
        if (seen.has(key)) hasNonDeterminism = true;
        seen.add(key);
      }
    }
  }

  if (hasEpsilon) return 'ε-NFA';
  if (hasNonDeterminism) return 'NFA';

  const alphabet = getAlphabet(transitions);
  for (const state of states) {
    for (const sym of alphabet) {
      if (!seen.has(`${state.id}::${sym}`)) return 'NFA';
    }
  }
  return 'DFA';
}

function getEpsilonClosure(startIds, transitions) {
  const visited = new Set(startIds);
  const usedEdges = new Set();
  const stack = [...startIds];

  while (stack.length > 0) {
    const current = stack.pop();
    for (const t of transitions) {
      if (t.from === current && parseSymbols(t.label).includes(EPSILON)) {
        usedEdges.add(t.id);
        if (!visited.has(t.to)) {
          visited.add(t.to);
          stack.push(t.to);
        }
      }
    }
  }
  return { states: [...visited], edges: [...usedEdges] };
}

export function simulateAutomaton(states, transitions, inputString) {
  const startState = states.find((s) => s.isStart);
  if (!startState) {
    return {
      error: 'No start state defined.',
      steps: [],
      accepted: false,
    };
  }

  const acceptIds = new Set(states.filter((s) => s.isAccept).map((s) => s.id));
  const initialClosure = getEpsilonClosure([startState.id], transitions);

  const steps = [
    {
      step: 0,
      char: null,
      consumed: '',
      remaining: inputString,
      activeStates: initialClosure.states,
      activeEdges: initialClosure.edges,
    },
  ];

  let currentStates = initialClosure.states;

  for (let i = 0; i < inputString.length; i++) {
    const char = inputString[i];
    const nextDirect = new Set();
    const activeEdges = new Set();

    for (const t of transitions) {
      if (currentStates.includes(t.from) && parseSymbols(t.label).includes(char)) {
        nextDirect.add(t.to);
        activeEdges.add(t.id);
      }
    }

    const closure = getEpsilonClosure([...nextDirect], transitions);
    closure.edges.forEach((id) => activeEdges.add(id));
    currentStates = closure.states;

    steps.push({
      step: i + 1,
      char,
      consumed: inputString.slice(0, i + 1),
      remaining: inputString.slice(i + 1),
      activeStates: currentStates,
      activeEdges: [...activeEdges],
    });
  }

  const finalStates = steps[steps.length - 1].activeStates;
  const accepted = finalStates.some((id) => acceptIds.has(id));

  return { error: null, steps, accepted };
}