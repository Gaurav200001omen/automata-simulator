export const PRESETS = {
  endsWith01: {
    name: 'DFA: Ends with "01"',
    sampleInput: '1001',
    batchInputs: '01\n1001\n110\n0011\n0001',
    states: [
      { id: 'q0', label: 'q0', x: 160, y: 220, isStart: true, isAccept: false },
      { id: 'q1', label: 'q1', x: 360, y: 220, isStart: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 560, y: 220, isStart: false, isAccept: true },
    ],
    transitions: [
      { id: 't1', from: 'q0', to: 'q0', label: '1' },
      { id: 't2', from: 'q0', to: 'q1', label: '0' },
      { id: 't3', from: 'q1', to: 'q1', label: '0' },
      { id: 't4', from: 'q1', to: 'q2', label: '1' },
      { id: 't5', from: 'q2', to: 'q1', label: '0' },
      { id: 't6', from: 'q2', to: 'q0', label: '1' },
    ],
  },
  evenZeros: {
    name: 'DFA: Even number of 0s',
    sampleInput: '10101',
    batchInputs: '\n00\n1010\n0\n111\n01010',
    states: [
      { id: 'q0', label: 'q0', x: 240, y: 220, isStart: true, isAccept: true },
      { id: 'q1', label: 'q1', x: 480, y: 220, isStart: false, isAccept: false },
    ],
    transitions: [
      { id: 't1', from: 'q0', to: 'q0', label: '1' },
      { id: 't2', from: 'q0', to: 'q1', label: '0' },
      { id: 't3', from: 'q1', to: 'q1', label: '1' },
      { id: 't4', from: 'q1', to: 'q0', label: '0' },
    ],
  },
  nfaContains101: {
    name: 'NFA: Contains "101"',
    sampleInput: '011010',
    batchInputs: '101\n011010\n1100\n0010\n10101',
    states: [
      { id: 'q0', label: 'q0', x: 130, y: 220, isStart: true, isAccept: false },
      { id: 'q1', label: 'q1', x: 290, y: 220, isStart: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 450, y: 220, isStart: false, isAccept: false },
      { id: 'q3', label: 'q3', x: 610, y: 220, isStart: false, isAccept: true },
    ],
    transitions: [
      { id: 't1', from: 'q0', to: 'q0', label: '0, 1' },
      { id: 't2', from: 'q0', to: 'q1', label: '1' },
      { id: 't3', from: 'q1', to: 'q2', label: '0' },
      { id: 't4', from: 'q2', to: 'q3', label: '1' },
      { id: 't5', from: 'q3', to: 'q3', label: '0, 1' },
    ],
  },
  epsilonNfa: {
    name: 'ε-NFA: a* b* c*',
    sampleInput: 'aabcc',
    batchInputs: '\naabcc\nbbb\ncba\naac\nbca',
    states: [
      { id: 'q0', label: 'q0', x: 160, y: 220, isStart: true, isAccept: false },
      { id: 'q1', label: 'q1', x: 360, y: 220, isStart: false, isAccept: false },
      { id: 'q2', label: 'q2', x: 560, y: 220, isStart: false, isAccept: true },
    ],
    transitions: [
      { id: 't1', from: 'q0', to: 'q0', label: 'a' },
      { id: 't2', from: 'q0', to: 'q1', label: 'ε' },
      { id: 't3', from: 'q1', to: 'q1', label: 'b' },
      { id: 't4', from: 'q1', to: 'q2', label: 'ε' },
      { id: 't5', from: 'q2', to: 'q2', label: 'c' },
    ],
  },
};