import type { QuizResult } from "../lib/share";
import { Heart } from "./Hearts";

function verdict(ratio: number, chases: number): string {
  if (ratio === 1) return "Soulmate certified. Frame this.";
  if (ratio >= 0.7) return "Pretty great. Minor supervision required.";
  if (ratio >= 0.4) return "They love you. They just don't listen.";
  if (chases > 0) return "Terrible answers, but they chased that Yes. That counts.";
  return "Do you two… talk?";
}

export function Results({ result }: { result: QuizResult }) {
  const total = result.answers.length;
  const score = result.answers.filter((a) => a.wrong.length === 0).length;
  const to = result.to || "Your Valentine";

  return (
    <main className="card wide fade-in">
      <div className="center">
        <Heart size={44} className="icon-heart" />
        <h1 className="title">{to} said yes</h1>
        <div className="score">
          {score}/{total}
        </div>
        <p className="verdict">{verdict(total ? score / total : 0, result.chases)}</p>
      </div>

      <ol className="answer-list">
        {result.answers.map((a, i) => (
          <li key={i} className={a.wrong.length ? "missed" : "nailed"}>
            <div className="answer-q">{a.question}</div>
            {a.wrong.length === 0 ? (
              <div className="answer-a">
                <span className="tag good">First try</span> {a.right}
              </div>
            ) : (
              <div className="answer-a">
                <span className="tag bad">
                  {a.wrong.length} wrong {a.wrong.length === 1 ? "guess" : "guesses"}
                </span>{" "}
                First said <s>{a.wrong.join(", then ")}</s>, finally got <strong>{a.right}</strong>
              </div>
            )}
          </li>
        ))}
      </ol>

      <div className="actions center">
        <a className="btn primary lg" href="#/create">
          Make another quiz
        </a>
      </div>
    </main>
  );
}
