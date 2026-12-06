import { useMemo, useState } from "react";
import { imageSrc, type Quiz } from "../lib/quiz";
import { copyText, resultLink, shareText, type AnswerRecord } from "../lib/share";

type Props = { quiz: Quiz; answers: AnswerRecord[]; chases: number; nos: number; demo: boolean };

export function Celebration({ quiz, answers, chases, nos, demo }: Props) {
  const [copied, setCopied] = useState(false);
  const score = answers.filter((a) => a.wrong.length === 0).length;
  const yesImage = imageSrc(quiz.yesImage);
  const link = useMemo(
    () => resultLink({ from: quiz.from, to: quiz.to, answers, chases, nos }),
    [quiz.from, quiz.to, answers, chases, nos],
  );
  const summary = `I said yes. Scored ${score}/${answers.length} on your quiz. See my answers:`;

  return (
    <main className="card narrow center fade-in">
      <Confetti />
      <h1 className="title">{quiz.yesMessage || "Yay! You said yes"}</h1>
      {yesImage && <img src={yesImage} alt="" className="reaction-img large" />}

      <div className="score">
        {score}/{answers.length}
      </div>

      {demo ? (
        <div className="actions">
          <a className="btn primary lg" href="#/create">
            Make your own
          </a>
        </div>
      ) : (
        <div className="actions">
          <button className="btn primary lg" onClick={() => shareText(summary, link)}>
            Send to {quiz.from || "them"}
          </button>
          <button
            className="btn ghost lg"
            onClick={async () => {
              setCopied(await copyText(`${summary}\n${link}`));
              window.setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      )}
    </main>
  );
}

const COLORS = ["#e8336b", "#f7a1bb", "#1f9d8b", "#f5a524", "#ffffff"];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        color: COLORS[i % COLORS.length],
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.2 + Math.random() * 1.8,
        wide: Math.random() > 0.5,
      })),
    [],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.color,
            width: p.wide ? 12 : 7,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
