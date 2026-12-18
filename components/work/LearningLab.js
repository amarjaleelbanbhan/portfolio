import { useState } from 'react';
import { getProjectBySlug } from '@/lib/content';

const labs = ['vertex-margins', 'compiler-construction-lab', 'neurallab'].map((slug) =>
  getProjectBySlug(slug),
);
const colours = ['Mint', 'Gold', 'Lilac'];
const points = [
  [50, 16],
  [80, 49],
  [66, 84],
  [34, 84],
  [20, 49],
];
const links = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 0],
  [0, 2],
  [0, 3],
];
const letters = 'ABCDE';

function GraphLesson() {
  const [nodes, setNodes] = useState([0, 1, 2, 1, 1]);
  const conflicts = links.filter(([u, v]) => nodes[u] === nodes[v]);
  const update = (index) => setNodes((current) => current.map((c, i) => (i === index ? (c + 1) % 3 : c)));
  return (
    <div className="lab-board">
      <div className="lab-top">
        <span>Vertex colouring</span>
        <button type="button" onClick={() => setNodes([0, 1, 2, 1, 1])}>
          Reset
        </button>
      </div>
      <div
        className="colour-map"
        role="group"
        aria-label="Colour the graph. Select a vertex to change its colour."
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {links.map(([u, v]) => (
            <line
              key={u + '-' + v}
              x1={points[u][0]}
              y1={points[u][1]}
              x2={points[v][0]}
              y2={points[v][1]}
              className={nodes[u] === nodes[v] ? 'clash' : ''}
            />
          ))}
        </svg>
        {points.map(([x, y], index) => (
          <button
            type="button"
            key={index}
            style={{ left: x + '%', top: y + '%' }}
            data-colour={nodes[index]}
            aria-label={
              'Vertex ' +
              letters[index] +
              (nodes[index] + 1) +
              ', ' +
              colours[nodes[index]] +
              '. Change colour'
            }
            onClick={() => update(index)}
          >
            {letters[index]}
            <small>{nodes[index] + 1}</small>
          </button>
        ))}
      </div>
      <p role="status">
        {conflicts.length
          ? 'Same colour on ' +
            conflicts.map(([a, b]) => letters[a] + '–' + letters[b]).join(', ') +
            '. Tap a vertex to change it.'
          : 'Solved. Every pair of neighbours has different colours.'}
      </p>
    </div>
  );
}

const trace = [
  ['id + id * id', 'Start with the input. Each id represents a value.'],
  ['E + id * id', 'Reduce the first id to E.'],
  ['E + E * id', 'Shift + and the next id. Reduce that id to E.'],
  ['E + E * E', 'Multiplication takes priority. Shift * and reduce the last id.'],
  ['E + E', 'Reduce the multiplication to one expression.'],
  ['E', 'Reduce the addition. One expression remains.'],
];
function CompilerLesson() {
  const [step, setStep] = useState(0);
  return (
    <div className="lab-board">
      <div className="lab-top">
        <span>Operator precedence</span>
        <button type="button" onClick={() => setStep(0)}>
          Reset
        </button>
      </div>
      <div className="parse-visual" aria-live="polite">
        <p>id + id * id</p>
        <strong key={step}>{trace[step][0]}</strong>
        <p>{trace[step][1]}</p>
      </div>
      <div className="lab-bottom">
        <button type="button" disabled={!step} onClick={() => setStep(step - 1)}>
          Back
        </button>
        <span>
          {step + 1} / {trace.length}
        </span>
        <button type="button" disabled={step === trace.length - 1} onClick={() => setStep(step + 1)}>
          Next step
        </button>
      </div>
    </div>
  );
}

function NeuronLesson() {
  const [weight, setWeight] = useState(0.8);
  const sum = 2 * weight - 1;
  const output = Math.max(0, sum);
  return (
    <div className="lab-board neuron-lab">
      <div className="lab-top">
        <span>One neuron · ReLU</span>
        <button type="button" onClick={() => setWeight(0.8)}>
          Reset
        </button>
      </div>
      <svg viewBox="0 0 320 156" aria-hidden="true" fill="none">
        <path d="M64 43L134 71M64 116L134 86M186 78H252" stroke="#95a398" />
        <path className="pulse" d="M64 43L134 71" strokeWidth={1 + Math.abs(weight) * 2} />
        <path className="pulse" d="M186 78H252" strokeWidth={output > 0 ? 1 + output : 0} />
        <g stroke="#b1c8ac" fill="#14201a">
          <circle cx="43" cy="35" r="22" />
          <circle cx="43" cy="121" r="22" />
          <circle cx="160" cy="78" r="30" />
          <circle cx="277" cy="78" r="25" fill={output > 0 ? '#335a40' : '#161911'} />
        </g>
        <g fill="#f8f3db" fontSize="14" textAnchor="middle">
          <text x="43" y="40">
            2
          </text>
          <text x="43" y="126">
            −1
          </text>
          <text x="104" y="40">
            × {weight.toFixed(1)}
          </text>
          <text x="160" y="83">
            {sum.toFixed(1)}
          </text>
          <text x="277" y="83">
            {output.toFixed(1)}
          </text>
          <g fontSize="11" fill="#ccd4b9">
            <text x="160" y="127">
              Sum
            </text>
            <text x="277" y="127">
              Output
            </text>
            <text x="87" y="138">
              Bias
            </text>
          </g>
        </g>
      </svg>
      <label>
        Weight{' '}
        <input
          aria-label="Neuron weight"
          type="range"
          min="-1"
          max="2"
          value={weight}
          step=".1"
          onChange={(e) => setWeight(e.target.valueAsNumber)}
        />
        <span>{weight.toFixed(1)}</span>
      </label>
      <p role="status">
        2 × {weight.toFixed(1)} − 1 = {sum.toFixed(1)}. ReLU outputs {output.toFixed(1)}.
      </p>
    </div>
  );
}

export default function LearningLab() {
  const [current, setCurrent] = useState(0);
  const lab = labs[current];
  return (
    <section id="learning-labs" className="lab-feature" aria-label="Learning labs">
      <div>
        <div className="project-tabs" role="group" aria-label="Interactive samples">
          {['Graph theory', 'Compilers', 'Deep learning'].map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <div key={lab.slug} className="lab-description">
          <p className="eyeline">Interactive sample</p>
          <h2>{lab.title}</h2>
          <p>
            {current === 0
              ? 'Two neighbours share a colour. Can you fix the graph with a single change? In the full lab you can draw your own graphs and work through algorithms step by step.'
              : current === 1
                ? 'Why does the parser wait to add? Follow one expression through its reductions. In the full lab you can try grammars, build parsing tables and check each move.'
                : 'How much weight does an input need before a neuron fires? Drag the weight to change the sum. This neuron outputs zero while the sum is negative.'}
          </p>
          <a className="night-button solid" href={lab.links.demo} target="_blank" rel="noopener noreferrer">
            Open full lab
          </a>
        </div>
      </div>
      {current === 0 ? <GraphLesson /> : current === 1 ? <CompilerLesson /> : <NeuronLesson />}
    </section>
  );
}
