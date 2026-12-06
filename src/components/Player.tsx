import { useEffect, useRef, useState } from "react";
import { PRAISE, ROASTS, pick, type Quiz } from "../lib/quiz";
import type { AnswerRecord } from "../lib/share";
import { FinalQuestion } from "./FinalQuestion";
import { Celebration } from "./Celebration";
import { Heart } from "./Hearts";

type Stage = "intro" | "quiz" | "final" | "done";
type Feedback = { kind: "right" | "wrong"; text: string; key: number };

export function Player({ quiz, demo = false }: { quiz: Quiz; demo?: boolean }) {
  const [stage, setStage] = useState<Stage>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [locked, setLocked] = useState(false);
  const [ending, setEnding] = useState({ chases: 0, nos: 0 });
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const total = quiz.questions.length;
  const question = quiz.questions[index];

  function choose(option: number) {
    if (locked || wrongPicks.includes(option)) return;

    if (option !== question.correct) {
      const roast = wrongPicks.length === 0 && question.roast ? question.roast : pick(ROASTS);
      setWrongPicks([...wrongPicks, option]);
      setFeedback({ kind: "wrong", text: roast, key: Date.now() });
      return;
    }

    setLocked(true);
    setFeedback({ kind: "right", text: pick(PRAISE), key: Date.now() });
    const record: AnswerRecord = {
      question: question.text,
      right: question.options[question.correct],
      wrong: wrongPicks.map((w) => question.options[w]),
    };
    timer.current = window.setTimeout(() => {
      setAnswers((a) => [...a, record]);
      setWrongPicks([]);
      setFeedback(null);
      setLocked(false);
      if (index + 1 < total) setIndex(index + 1);
      else setStage("final");
    }, 1100);
  }

  if (stage === "intro") {
    return (
      <main className="card narrow center fade-in">
        <Heart size={44} className="icon-heart" />
        <p className="eyebrow">{demo ? "Demo quiz" : `For ${quiz.to || "you"}`}</p>
        <h1 className="title">
          {quiz.from || "Someone"} made you a love quiz
        </h1>
        <p className="muted">
          {total} {total === 1 ? "question" : "questions"}. Answer honestly.
        </p>
        <div className="actions">
          <button className="btn primary lg" onClick={() => setStage("quiz")}>
            Start the quiz
          </button>
        </div>
      </main>
    );
  }

  if (stage === "final") {
    return <FinalQuestion quiz={quiz} onYes={(result) => (setEnding(result), setStage("done"))} />;
  }

  if (stage === "done") {
    return <Celebration quiz={quiz} answers={answers} chases={ending.chases} nos={ending.nos} demo={demo} />;
  }

  return (
    <main className={`card narrow quiz-card ${feedback?.kind === "wrong" ? "shake" : ""}`} key={feedback?.key}>
      <div className="progress" aria-label={`Question ${index + 1} of ${total}`}>
        <div className="progress-bar" style={{ width: `${(index / total) * 100}%` }} />
      </div>
      <p className="eyebrow">
        Question {index + 1} of {total}
      </p>
      <h2 className="question">{question.text}</h2>

      <div className="options">
        {question.options.map((option, i) => {
          const wrong = wrongPicks.includes(i);
          const right = locked && i === question.correct;
          return (
            <button
              key={i}
              className={`option ${wrong ? "wrong" : ""} ${right ? "right" : ""}`}
              disabled={wrong || (locked && !right)}
              onClick={() => choose(i)}
            >
              <span className="option-letter">{String.fromCharCode(65 + i)}</span>
              {option}
            </button>
          );
        })}
      </div>

      <div className={`feedback ${feedback?.kind ?? ""}`} aria-live="polite">
        {feedback?.text ?? " "}
      </div>
    </main>
  );
}
