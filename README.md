## Overview

**Automata Studio** bridges theoretical computer science with an intuitive, modern web experience. Built with pure SVG and React, it enables students, researchers, and engineers to visually construct finite automata and Turing machines, observe non-deterministic branch expansions in real-time, execute step-by-step simulations, and run standard textbook reduction algorithms like **Subset Construction** and **Hopcroft DFA Minimization**.

---

## Features

### 1. Custom Interactive SVG Canvas & Graph Editor
- **Zero-Dependency SVG Architecture**: Pure React-driven vector rendering without heavy third-party graph dependencies.
- **Drag-and-Drop Positioning**: Smooth, boundary-constrained state repositioning with instant vector recalculations.
- **Quadratic Bézier Curves**: Bidirectional transitions ($q_i \to q_j$ and $q_j \to q_i$) automatically separate along perpendicular normal vectors to prevent overlapping.
- **Cubic Bézier Self-Loops**: Graceful upward-curving self-transitions ($q_i \to q_i$).
- **Formal Notation Standards**:
  - **Start State**: Directed green incoming marker vector.
  - **Accept State**: Concentric double-ring rendering.
  - **Arrowhead Perimeter Trimming**: Trigonometric tangent intersection math ensures arrow markers stop exactly at the state perimeter (`NODE_RADIUS = 26px`), never clipping into circle centers.
- **Live Active Pulse Animations**: Real-time animated glow rings around active states and edge markers during string evaluation.
- **Extended Hit-Area Geometry**: Dual-layered SVG pathing with invisible $14\text{px}$ hit areas for effortless edge clicking and editing.

### 2. Automata Simulation & Classification Engine
- **Automated Machine Detection**: Real-time classification into **DFA**, **NFA**, or **$\epsilon$-NFA** based on $\epsilon$-transitions, branch factor, and alphabet completeness.
- **Epsilon-Closure Computation**: Depth-first recursive expansion across $\epsilon$-reachable states without symbol consumption.
- **Step-by-Step Playback Controller**: Run, Pause, Step-Forward, Step-Back, and Reset with customizable animation timings.
- **Real-Time Visual Tape**: Character-by-character consumption highlighting (consumed vs. active symbol vs. remaining tail).

### 3. Formal Conversions & Algorithms
- **Subset Construction (Powerset Conversion)**: Converts any NFA or $\epsilon$-NFA into an equivalent complete DFA.
- **DFA Minimization (Partition Refinement)**: Minimizes DFAs using state equivalence partitioning (distinguishing accept vs. non-accept groups).
- **Circular Graph Auto-Layout**: Automatically computes clean polar coordinate placements for newly synthesized states.

### 4. Turing Machine Workbench
- **1-Tape Turing Machine Engine**: Supports state transitions with tape read, symbol overwrite, and head direction movements ($\text{L}/\text{R}$).
- **Interactive Ribbon Tape**: Animated physical tape visualizer tracking the read/write head.
- **Built-in Presets**:
  - Binary Incrementation ($n + 1$)
  - Palindrome Detection ($w = w^R$)
  - $0^n 1^n$ Context-Free Language Verification

### 5. Formal Verification & Batch Testing
- **Dynamic 5-Tuple Definition**: Live rendering of $M = (Q, \Sigma, \delta, q_0, F)$.
- **Automated Transition Table**: Dynamically updated $\delta$ matrix displaying all transition mappings.
- **Batch String Tester**: Test dozens of inputs simultaneously with instantaneous Accepted / Rejected verdicts.
- **JSON Import / Export**: One-click download of the complete machine state definition.

---

## Mathematical & Architectural Highlights

### Bidirectional Bézier Separation
To curve opposing transitions between state $A(x_1, y_1)$ and state $B(x_2, y_2)$:
1. Calculate direction unit vector: $\vec{u} = \frac{\vec{B} - \vec{A}}{\|\vec{B} - \vec{A}\|}$
2. Compute perpendicular normal: $\vec{p} = (-u_y, u_x)$
3. Offset quadratic control point:
   $$\vec{P}_{\text{ctrl}} = \frac{\vec{A} + \vec{B}}{2} + \vec{p} \times 34$$
4. Midpoint label position on Quadratic curve at $t = 0.5$:
   $$B(0.5) = \frac{\vec{P}_{\text{start}} + 2\vec{P}_{\text{ctrl}} + \vec{P}_{\text{end}}}{4}$$

---

## Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Deployment**: [GitHub Pages](https://pages.github.com/)

---

## Getting Started

### Prerequisites
- Node.js (v18.0 or later)
- npm or pnpm

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/automata-simulator.git
cd automata-simulator

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

### Build & Production Preview

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview
```

### Deploy to GitHub Pages

```bash
npm run deploy
```

---

## Project Structure

```text
automata-simulator/
├── public/                 # Static assets
├── src/
│   ├── components/
│   │   ├── Canvas.jsx       # Custom SVG editor, Bézier math & graph renderer
│   │   ├── ControlBar.jsx   # Playback debugger, step controls & tape tracker
│   │   ├── Sidebar.jsx      # 5-Tuple, transition matrix, presets & batch tester
│   │   └── TapeView.jsx     # Interactive Turing Machine ribbon tape visualizer
│   ├── engine/
│   │   ├── conversions.js   # Subset Construction & DFA Minimization algorithms
│   │   ├── dfa.js           # Epsilon-closure, machine classifier & step runner
│   │   ├── presets.js       # Pre-configured Automata examples
│   │   └── turingMachine.js # Turing Machine operational engine & sample problems
│   ├── App.jsx              # Global state orchestrator & toolbar
│   ├── main.jsx             # React entry point
│   └── index.css            # Tailwind CSS styling
├── package.json
└── vite.config.js
```

---

## Team & Responsibilities

| Contributor | Core Responsibility |
| :--- | :--- |
| **Devashish Anand**  | **Interactive SVG Canvas & Graph Renderer**<br>Designed and implemented the custom SVG state-transition editor, drag-and-drop state positioning, quadratic Bézier curves for bidirectional edges, self-loop rendering, double-circle accept states, start-state arrows, and live active-state/edge glow animations. |
| **Gaurav Raj**  | **App Architecture, Toolbar & UI Styling**<br>Built the root workspace layout, interactive drawing toolbar (Select/Drag, Add State, Add Edge, Accept State, Start State, Delete, Clear), state/transition CRUD validation handlers, dark-mode Tailwind CSS styling, and component integration. |
| **Harsh Chouhan**  | **FA Simulation Engine & Playback Controls**<br>Implemented the pure JavaScript simulation engine for DFA, NFA, and εNFA execution, symbol parsing and εnormalization, automatic machinetype detection, ε-closure computation, step-by-step trace generation, and the bottom playback bar (Run, Pause, Step Forward, Step Back, Reset, live input tape, and Accept/Reject badges). |
| **Aryan Dangi**  | **NFA/ε-NFA to DFA Conversion Subset Construction**<br>Implemented Rabin–Scott Subset Construction to convert any NFA or εNFA into an equivalent complete DFA, including reachable state-subset exploration, ε-closure expansion, explicit dead/trap state (∅) generation, and edge label merging. |
| **Dikshant**  | **DFA Minimization, Auto-Layout & Verification**<br>Implemented Partition Refinement (Myhill–Nerode equivalence classes) to merge redundant DFA states, built the automatic circular graph layout, integrated the analysis sidebar and preset library, and verified language equivalence and edge cases against hand-worked traces.  |

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
