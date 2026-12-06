import { useRef, useState } from "react";

export function Landing() {
  return (
    <main className="landing">
      <h1 className="hero-title">
        Ask them out.
        <br />
        <em>Make them work for it.</em>
      </h1>
      <p className="hero-sub">A love quiz where the Yes button runs away.</p>
      <div className="actions">
        <a className="btn primary lg" href="#/create">
          Create your quiz
        </a>
        <a className="btn ghost lg" href="#/demo">
          Try the demo
        </a>
      </div>
      <Teaser />
    </main>
  );
}

/** "Will you be mine?" with a Yes button that hops around inside its box. */
function Teaser() {
  const [pos, setPos] = useState({ x: 30, y: 62 });
  const [tries, setTries] = useState(0);
  const lastMove = useRef(0);

  const hop = () => {
    const now = Date.now();
    if (now - lastMove.current < 150) return;
    lastMove.current = now;
    setTries((t) => t + 1);
    setPos({ x: 12 + Math.random() * 76, y: 45 + Math.random() * 40 });
  };

  return (
    <div className="teaser">
      <p className="teaser-q">Will you be mine?</p>
      <button
        className="btn yes teaser-yes"
        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
        onMouseEnter={hop}
        onPointerDown={(e) => {
          e.preventDefault();
          hop();
        }}
      >
        Yes
      </button>
      <button className="btn no teaser-no">No</button>
      <span className="scribble">{tries ? `missed ${tries}x` : "go on, click yes"}</span>
    </div>
  );
}
