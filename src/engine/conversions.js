import { EPSILON, getAlphabet, parseSymbols } from './dfa';

function epsilonClosure(stateIds, transitions) {
  const visited = new Set(stateIds);
  const stack = [...stateIds];

  while (stack.length > 0) {
    const curr = stack.pop();
    for (const t of transitions) {
      if (t.from === curr && parseSymbols(t.label).includes(EPSILON)) {
        if (!visited.has(t.to)) {
          visited.add(t.to);
          stack.push(t.to);
        }
      }
    }
  }
  return [...visited].sort();
}

function layoutStatesInCircle(rawStates, centerX = 380, centerY = 230) {
  const count = rawStates.length;
  if (count === 1) {
    return [{ ...rawStates[0], x: centerX, y: centerY }];
  }
  const radius = Math.min(180, Math.max(100, count * 28));
  return rawStates.map((s, i) => {
    const angle = Math.PI + (2 * Math.PI * i) / count;
    return {
      ...s,
      x: Math.round(centerX + radius * Math.cos(angle)),
      y: Math.round(centerY + radius * Math.sin(angle)),
    };
  });
}

function mergeTransitions(rawEdges) {
  const map = new Map();
  for (const { from, to, sym } of rawEdges) {
    const key = `${from}::${to}`;
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(sym);
  }
  let idx = 1;
  return [...map.entries()].map(([key, syms]) => {
    const [from, to] = key.split('::');
    return {
      id: `t_${Date.now()}_${idx++}`,
      from,
      to,
      label: [...syms].sort().join(', '),
    };
  });
}

/**
 * Subset Construction: Converts any NFA or ε-NFA into an equivalent complete DFA.
 */
export function convertNfaToDfa(states, transitions) {
  const startState = states.find((s) => s.isStart);
  if (!startState) {
    return { error: 'Define a start state before converting.' };
  }

  const alphabet = getAlphabet(transitions);
  const acceptIds = new Set(states.filter((s) => s.isAccept).map((s) => s.id));

  const startSet = epsilonClosure([startState.id], transitions);
  const startKey = startSet.join(',');

  const subsetToId = new Map();
  const queue = [startSet];
  const dfaStates = [];
  const rawEdges = [];

  const getOrCreateState = (subset) => {
    const key = subset.join(',');
    if (!subsetToId.has(key)) {
      const id = `q${dfaStates.length}`;
      subsetToId.set(key, id);
      const isAccept = subset.some((s) => acceptIds.has(s));
      dfaStates.push({
        id,
        label: subset.length === 0 ? '∅' : id,
        isStart: key === startKey,
        isAccept,
      });
      queue.push(subset);
    }
    return subsetToId.get(key);
  };

  getOrCreateState(startSet);

  while (queue.length > 0) {
    const currentSubset = queue.shift();
    const fromId = subsetToId.get(currentSubset.join(','));

    for (const sym of alphabet) {
      const directTargets = new Set();
      for (const stateId of currentSubset) {
        for (const t of transitions) {
          if (t.from === stateId && parseSymbols(t.label).includes(sym)) {
            directTargets.add(t.to);
          }
        }
      }
      const nextSubset = epsilonClosure([...directTargets], transitions);
      const toId = getOrCreateState(nextSubset);
      rawEdges.push({ from: fromId, to: toId, sym });
    }
  }

  return {
    error: null,
    states: layoutStatesInCircle(dfaStates),
    transitions: mergeTransitions(rawEdges),
    message: `Converted to ${dfaStates.length}-state DFA via Subset Construction.`,
  };
}

/**
 * Partition Refinement: Minimizes a DFA (auto-converts NFA/ε-NFA first if needed).
 */
export function minimizeDfa(states, transitions) {
  const originalCount = states.length;
  const converted = convertNfaToDfa(states, transitions);
  if (converted.error) return converted;

  const dfaStates = converted.states;
  const dfaTransitions = converted.transitions;
  const alphabet = getAlphabet(dfaTransitions);

  // Build quick lookup: delta[stateId][sym] = targetStateId
  const delta = {};
  for (const s of dfaStates) delta[s.id] = {};
  for (const t of dfaTransitions) {
    for (const sym of parseSymbols(t.label)) {
      delta[t.from][sym] = t.to;
    }
  }

  // Initial partition: Accept vs Non-Accept states
  const acceptGroup = dfaStates.filter((s) => s.isAccept).map((s) => s.id);
  const nonAcceptGroup = dfaStates.filter((s) => !s.isAccept).map((s) => s.id);

  let partitions = [];
  if (acceptGroup.length > 0) partitions.push(acceptGroup);
  if (nonAcceptGroup.length > 0) partitions.push(nonAcceptGroup);

  // Iteratively refine partitions until no group splits
  let changed = true;
  while (changed) {
    changed = false;
    const stateToGroup = {};
    partitions.forEach((group, idx) => {
      group.forEach((id) => {
        stateToGroup[id] = idx;
      });
    });

    const nextPartitions = [];
    for (const group of partitions) {
      if (group.length <= 1) {
        nextPartitions.push(group);
        continue;
      }

      const buckets = new Map();
      for (const stateId of group) {
        const signature = alphabet
          .map((sym) => stateToGroup[delta[stateId][sym]])
          .join('|');
        if (!buckets.has(signature)) buckets.set(signature, []);
        buckets.get(signature).push(stateId);
      }

      if (buckets.size > 1) changed = true;
      for (const subGroup of buckets.values()) {
        nextPartitions.push(subGroup);
      }
    }
    partitions = nextPartitions;
  }

  // Reconstruct minimized DFA
  const startId = dfaStates.find((s) => s.isStart)?.id;
  const acceptSet = new Set(dfaStates.filter((s) => s.isAccept).map((s) => s.id));

  // Put the start partition first so it becomes q0
  partitions.sort((a, b) => (a.includes(startId) ? -1 : b.includes(startId) ? 1 : 0));

  const oldToNew = {};
  const minStates = partitions.map((group, idx) => {
    const newId = `q${idx}`;
    group.forEach((oldId) => {
      oldToNew[oldId] = newId;
    });
    return {
      id: newId,
      label: newId,
      isStart: group.includes(startId),
      isAccept: group.some((id) => acceptSet.has(id)),
    };
  });

  const rawEdges = [];
  partitions.forEach((group, idx) => {
    const rep = group[0];
    const fromId = `q${idx}`;
    for (const sym of alphabet) {
      const targetOld = delta[rep][sym];
      if (targetOld !== undefined) {
        rawEdges.push({ from: fromId, to: oldToNew[targetOld], sym });
      }
    }
  });

  const message =
    minStates.length < originalCount
      ? `Minimized from ${originalCount} states to ${minStates.length} states.`
      : `Minimized DFA has ${minStates.length} states (already minimal).`;

  return {
    error: null,
    states: layoutStatesInCircle(minStates),
    transitions: mergeTransitions(rawEdges),
    message,
  };
}