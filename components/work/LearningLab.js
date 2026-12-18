import { useState } from 'react';
import { getProjectBySlug } from '@/lib/content';

const labs = ['vertex-margins', 'compiler-construction-lab'].map((slug) => getProjectBySlug(slug));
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

export default function LearningLab() {
  const [current, setCurrent] = useState(0);
  const lab = labs[current];
  return (
    <section id="learning-labs" className="lab-feature" aria-label="Learning labs">
      <div>
        <div className="project-tabs" role="group" aria-label="Interactive samples">
          {['Graph theory', 'Compilers'].map((label, index) => (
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
              : 'Why does the parser wait to add? Follow one expression through its reductions. In the full lab you can try grammars, build parsing tables and check each move.'}
          </p>
          <a className="night-button solid" href={lab.links.demo} target="_blank" rel="noopener noreferrer">
            Open full lab
          </a>
        </div>
      </div>
      {current === 0 ? <GraphLesson /> : <CompilerLesson />}
    </section>
  );
}
