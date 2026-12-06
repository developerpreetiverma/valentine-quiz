import { useEffect, useRef, useState } from "react";
import { DEFAULT_QUESTIONS, LIMITS, defaultQuiz, newId, validateQuiz, type Question, type Quiz } from "../lib/quiz";
import { copyText, quizLink, shareText } from "../lib/share";
import { ImagePicker } from "./ImagePicker";

const DRAFT_KEY = "love-quiz-draft-v2";
const LONG_LINK = 4000;

function loadDraft(): Quiz | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Quiz) : null;
  } catch {
    return null;
  }
}

function saveDraft(quiz: Quiz) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(quiz));
  } catch {
    // Storage full or blocked — the draft just won't survive a reload.
  }
}

export function Creator() {
  const [quiz, setQuiz] = useState<Quiz>(() => loadDraft() ?? defaultQuiz());
  const [errors, setErrors] = useState<string[]>([]);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => saveDraft(quiz), [quiz]);
  // Any edit invalidates a previously generated link.
  useEffect(() => setLink(null), [quiz]);

  const update = (patch: Partial<Quiz>) => setQuiz((q) => ({ ...q, ...patch }));
  const updateQuestion = (i: number, patch: Partial<Question>) =>
    setQuiz((q) => ({ ...q, questions: q.questions.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));

  function moveQuestion(i: number, dir: -1 | 1) {
    setQuiz((q) => {
      const qs = [...q.questions];
      [qs[i], qs[i + dir]] = [qs[i + dir], qs[i]];
      return { ...q, questions: qs };
    });
  }

  function removeQuestion(i: number) {
    setQuiz((q) => ({ ...q, questions: q.questions.filter((_, j) => j !== i) }));
  }

  function addQuestion() {
    setQuiz((q) => ({
      ...q,
      questions: [...q.questions, { id: newId(), text: "", options: ["", ""], correct: 0, roast: "" }],
    }));
  }

  function startBlank() {
    if (!confirm("Remove all questions and start with a blank one?")) return;
    update({ questions: [{ id: newId(), text: "", options: ["", ""], correct: 0, roast: "" }] });
  }

  function restoreDefaults() {
    if (!confirm("Replace your questions with the 10 default questions?")) return;
    update({ questions: DEFAULT_QUESTIONS.map((q) => ({ ...q, options: [...q.options], id: newId() })) });
  }

  function generate() {
    const problems = validateQuiz(quiz);
    setErrors(problems);
    if (problems.length) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setLink(quizLink(quiz));
    requestAnimationFrame(() => shareRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  const inviteText = `${quiz.to.trim() || "Hey"}, I made a little quiz for you. Let's see how well you know me…`;

  return (
    <main className="creator">
      <header className="creator-head">
        <a href="#/" className="back">
          ← Home
        </a>
        <h1 className="title">Create your love quiz</h1>
        <p className="muted">Your progress is saved on this device automatically.</p>
      </header>

      {errors.length > 0 && (
        <div className="card error-box" role="alert">
          <strong>Almost there! Please fix:</strong>
          <ul>
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <section className="card">
        <h2 className="section-title">Who's this for?</h2>
        <div className="grid-2">
          <label className="field">
            <span className="field-label">Your name</span>
            <input
              className="input"
              maxLength={60}
              placeholder="e.g. Rahul"
              value={quiz.from}
              onChange={(e) => update({ from: e.target.value })}
            />
          </label>
          <label className="field">
            <span className="field-label">Their name</span>
            <input
              className="input"
              maxLength={60}
              placeholder="e.g. Priya"
              value={quiz.to}
              onChange={(e) => update({ to: e.target.value })}
            />
          </label>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">Questions ({quiz.questions.length})</h2>
          <div className="section-tools">
            <button className="link-btn" onClick={restoreDefaults}>
              Use default questions
            </button>
            <button className="link-btn" onClick={startBlank}>
              Start blank
            </button>
          </div>
        </div>
        <p className="tiny muted">
          Tick the right answer. A wrong pick gets roasted and they have to try again.
        </p>

        <div className="question-list">
          {quiz.questions.map((q, i) => (
            <QuestionEditor
              key={q.id ?? i}
              index={i}
              question={q}
              count={quiz.questions.length}
              onChange={(patch) => updateQuestion(i, patch)}
              onMove={(dir) => moveQuestion(i, dir)}
              onRemove={() => removeQuestion(i)}
            />
          ))}
        </div>

        {quiz.questions.length < LIMITS.maxQuestions && (
          <button className="btn ghost full" onClick={addQuestion}>
            + Add a question
          </button>
        )}
      </section>

      <section className="card">
        <h2 className="section-title">The big finale</h2>
        <label className="field">
          <span className="field-label">Final question (Yes / No)</span>
          <input
            className="input"
            maxLength={200}
            value={quiz.finalQuestion}
            onChange={(e) => update({ finalQuestion: e.target.value })}
          />
        </label>

        <label className="field">
          <span className="field-label">
            The Yes button escapes <strong>{quiz.attempts}</strong> times before it can be clicked
          </span>
          <input
            type="range"
            min={LIMITS.minAttempts}
            max={LIMITS.maxAttempts}
            value={quiz.attempts}
            onChange={(e) => update({ attempts: Number(e.target.value) })}
          />
          <span className="tiny muted">If they really love you, they'll keep chasing it.</span>
        </label>

        <div className="grid-2">
          <label className="field">
            <span className="field-label">Message when they say Yes</span>
            <input
              className="input"
              maxLength={200}
              value={quiz.yesMessage}
              onChange={(e) => update({ yesMessage: e.target.value })}
            />
          </label>
          <label className="field">
            <span className="field-label">Message when they click No</span>
            <input
              className="input"
              maxLength={200}
              value={quiz.noMessage}
              onChange={(e) => update({ noMessage: e.target.value })}
            />
          </label>
        </div>

        <div className="grid-2">
          <ImagePicker
            label="Yes picture"
            hint="Your cutest couple photo, a happy dance GIF…"
            value={quiz.yesImage}
            fallback="builtin:happy"
            onChange={(v) => update({ yesImage: v })}
          />
          <ImagePicker
            label="No picture"
            hint="Your angriest face. Make them regret it."
            value={quiz.noImage}
            fallback="builtin:angry"
            onChange={(v) => update({ noImage: v })}
          />
        </div>
      </section>

      <div className="sticky-actions">
        <button className="btn primary lg" onClick={generate}>
          Get my share link
        </button>
      </div>

      {link && (
        <section className="card share-card pop" ref={shareRef}>
          <h2 className="section-title">Your quiz is ready</h2>
          <p className="muted">Send this link to {quiz.to.trim() || "your person"}. Only people with the link can open it.</p>
          <div className="link-row">
            <input className="input" readOnly value={link} onFocus={(e) => e.target.select()} />
            <button
              className="btn primary"
              onClick={async () => {
                setCopied(await copyText(link));
                window.setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          {link.length > LONG_LINK && (
            <p className="warn tiny">
              Heads up: this link is long ({Math.round(link.length / 1000)}k characters) because of your uploaded
              photo. Most apps handle it, but if it gets cut off, use an image link instead.
            </p>
          )}
          <div className="actions">
            <button className="btn whatsapp" onClick={() => shareText(inviteText, link)}>
              Share on WhatsApp / apps
            </button>
            <a className="btn ghost" href={link} target="_blank" rel="noopener">
              Preview quiz
            </a>
          </div>
        </section>
      )}
    </main>
  );
}

type EditorProps = {
  index: number;
  question: Question;
  count: number;
  onChange: (patch: Partial<Question>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
};

function QuestionEditor({ index, question, count, onChange, onMove, onRemove }: EditorProps) {
  const setOption = (i: number, value: string) =>
    onChange({ options: question.options.map((o, j) => (j === i ? value : o)) });

  function removeOption(i: number) {
    const options = question.options.filter((_, j) => j !== i);
    const correct = i === question.correct ? 0 : question.correct > i ? question.correct - 1 : question.correct;
    onChange({ options, correct });
  }

  return (
    <div className="q-editor">
      <div className="q-editor-head">
        <span className="q-num">Q{index + 1}</span>
        <div className="q-tools">
          <button className="icon-btn" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up">
            ↑
          </button>
          <button className="icon-btn" disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down">
            ↓
          </button>
          <button className="icon-btn danger" disabled={count <= 1} onClick={onRemove} aria-label="Delete question">
            ✕
          </button>
        </div>
      </div>

      <input
        className="input q-text"
        maxLength={300}
        placeholder="Ask something only they would know…"
        value={question.text}
        onChange={(e) => onChange({ text: e.target.value })}
      />

      <div className="q-options">
        {question.options.map((option, i) => (
          <div className={`q-option ${question.correct === i ? "is-correct" : ""}`} key={i}>
            <label className="correct-toggle" title="Mark as the right answer">
              <input
                type="radio"
                name={`correct-${question.id ?? index}`}
                checked={question.correct === i}
                onChange={() => onChange({ correct: i })}
              />
              <span>{question.correct === i ? "✓ Right" : "Wrong"}</span>
            </label>
            <input
              className="input"
              maxLength={200}
              placeholder={`Answer ${String.fromCharCode(65 + i)}`}
              value={option}
              onChange={(e) => setOption(i, e.target.value)}
            />
            {question.options.length > LIMITS.minOptions && (
              <button className="icon-btn" onClick={() => removeOption(i)} aria-label="Remove answer">
                ✕
              </button>
            )}
          </div>
        ))}
        {question.options.length < LIMITS.maxOptions && (
          <button className="link-btn" onClick={() => onChange({ options: [...question.options, ""] })}>
            + Add answer
          </button>
        )}
      </div>

      <input
        className="input roast"
        maxLength={300}
        placeholder="Sarcastic comeback for a wrong answer (optional)"
        value={question.roast ?? ""}
        onChange={(e) => onChange({ roast: e.target.value })}
      />
    </div>
  );
}
