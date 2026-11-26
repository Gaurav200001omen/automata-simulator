export const BLANK = '_';

export const TM_PRESETS = {
  binaryIncrement: {
    name: 'TM: Binary Increment (+1)',
    description: 'Adds 1 to a binary number on the tape.',
    sampleInput: '1011',
    startState: 'q_right',
    acceptStates: ['q_accept'],
    transitions: [
      // Move to the rightmost bit
      { from: 'q_right', read: '0', write: '0', move: 'R', to: 'q_right' },
      { from: 'q_right', read: '1', write: '1', move: 'R', to: 'q_right' },
      { from: 'q_right', read: BLANK, write: BLANK, move: 'L', to: 'q_add' },
      // Add 1 with carry moving left
      { from: 'q_add', read: '1', write: '0', move: 'L', to: 'q_add' },
      { from: 'q_add', read: '0', write: '1', move: 'S', to: 'q_accept' },
      { from: 'q_add', read: BLANK, write: '1', move: 'S', to: 'q_accept' },
    ],
  },
  flipBits: {
    name: 'TM: Bitwise NOT (0 ↔ 1)',
    description: 'Inverts every 0 to 1 and every 1 to 0.',
    sampleInput: '10010',
    startState: 'q0',
    acceptStates: ['q_accept'],
    transitions: [
      { from: 'q0', read: '0', write: '1', move: 'R', to: 'q0' },
      { from: 'q0', read: '1', write: '0', move: 'R', to: 'q0' },
      { from: 'q0', read: BLANK, write: BLANK, move: 'S', to: 'q_accept' },
    ],
  },
};

export function simulateTuringMachine(preset, inputString, maxSteps = 200) {
  const tape = inputString.length > 0 ? inputString.split('') : [BLANK];
  let head = 0;
  let state = preset.startState;

  const steps = [
    {
      step: 0,
      state,
      head,
      tape: [...tape],
      rule: 'Initial configuration',
      status: 'running',
    },
  ];

  for (let i = 1; i <= maxSteps; i++) {
    if (preset.acceptStates.includes(state)) {
      steps[steps.length - 1].status = 'accepted';
      break;
    }

    const currentSymbol = tape[head] ?? BLANK;
    const rule = preset.transitions.find(
      (t) => t.from === state && t.read === currentSymbol
    );

    if (!rule) {
      steps[steps.length - 1].status = 'rejected';
      break;
    }

    tape[head] = rule.write;
    state = rule.to;

    if (rule.move === 'R') {
      head += 1;
      if (head >= tape.length) tape.push(BLANK);
    } else if (rule.move === 'L') {
      head -= 1;
      if (head < 0) {
        tape.unshift(BLANK);
        head = 0;
      }
    }

    const isAccept = preset.acceptStates.includes(state);
    steps.push({
      step: i,
      state,
      head,
      tape: [...tape],
      rule: `δ(${rule.from}, ${rule.read}) → (${rule.to}, ${rule.write}, ${rule.move})`,
      status: isAccept ? 'accepted' : 'running',
    });

    if (isAccept) break;
  }

  return steps;
}