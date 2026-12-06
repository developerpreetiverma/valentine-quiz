import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { LIMITS, type Quiz } from "./quiz";

// Everything lives in the URL hash, so there is no backend and nothing is stored on a server.
// Keys are kept short to keep links short.

type QuizPayload = {
  v: 1;
  f: string;
  t: string;
  q: [string, string[], number, string?][];
  fq: string;
  a: number;
  yi: string;
  ni: string;
  ym: string;
  nm: string;
};

export type AnswerRecord = {
  question: string;
  right: string;
  /** Wrong options picked before getting it right. */
  wrong: string[];
};

export type QuizResult = {
  from: string;
  to: string;
  answers: AnswerRecord[];
  chases: number;
  nos: number;
};

type ResultPayload = {
  v: 1;
  f: string;
  t: string;
  a: [string, string, string[]][];
  c: number;
  n: number;
};

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.slice(0, max) : "");
const int = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
const image = (v: unknown) => {
  const s = str(v, 200_000);
  return s.startsWith("builtin:") || /^https?:\/\//i.test(s) || /^data:image\//i.test(s) ? s : "";
};

function decode<T>(data: string): T | null {
  try {
    const json = decompressFromEncodedURIComponent(data);
    return json ? (JSON.parse(json) as T) : null;
  } catch {
    return null;
  }
}

export function encodeQuiz(quiz: Quiz): string {
  const payload: QuizPayload = {
    v: 1,
    f: quiz.from.trim(),
    t: quiz.to.trim(),
    q: quiz.questions.map((q) => {
      const row: [string, string[], number, string?] = [q.text.trim(), q.options.map((o) => o.trim()), q.correct];
      if (q.roast?.trim()) row.push(q.roast.trim());
      return row;
    }),
    fq: quiz.finalQuestion.trim(),
    a: quiz.attempts,
    yi: quiz.yesImage,
    ni: quiz.noImage,
    ym: quiz.yesMessage.trim(),
    nm: quiz.noMessage.trim(),
  };
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeQuiz(data: string): Quiz | null {
  const p = decode<QuizPayload>(data);
  if (!p || p.v !== 1 || !Array.isArray(p.q)) return null;
  const questions = p.q
    .slice(0, LIMITS.maxQuestions)
    .filter((row) => Array.isArray(row) && Array.isArray(row[1]) && row[1].length >= LIMITS.minOptions)
    .map(([text, options, correct, roast]) => {
      const opts = options.slice(0, LIMITS.maxOptions).map((o) => str(o, 200));
      return {
        text: str(text, 300),
        options: opts,
        correct: int(correct, 0, opts.length - 1, 0),
        roast: str(roast, 300) || undefined,
      };
    });
  if (!questions.length) return null;
  return {
    from: str(p.f, 60),
    to: str(p.t, 60),
    questions,
    finalQuestion: str(p.fq, 200) || "Will you be my Valentine?",
    attempts: int(p.a, LIMITS.minAttempts, LIMITS.maxAttempts, 6),
    yesImage: image(p.yi),
    noImage: image(p.ni),
    yesMessage: str(p.ym, 200),
    noMessage: str(p.nm, 200),
  };
}

export function encodeResult(r: QuizResult): string {
  const payload: ResultPayload = {
    v: 1,
    f: r.from,
    t: r.to,
    a: r.answers.map((a) => [a.question, a.right, a.wrong]),
    c: r.chases,
    n: r.nos,
  };
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeResult(data: string): QuizResult | null {
  const p = decode<ResultPayload>(data);
  if (!p || p.v !== 1 || !Array.isArray(p.a)) return null;
  return {
    from: str(p.f, 60),
    to: str(p.t, 60),
    answers: p.a
      .filter((row) => Array.isArray(row))
      .slice(0, LIMITS.maxQuestions)
      .map(([question, right, wrong]) => ({
        question: str(question, 300),
        right: str(right, 200),
        wrong: Array.isArray(wrong) ? wrong.slice(0, LIMITS.maxOptions).map((w) => str(w, 200)) : [],
      })),
    chases: int(p.c, 0, 999, 0),
    nos: int(p.n, 0, 999, 0),
  };
}

export function appUrl(route: string): string {
  return `${location.origin}${location.pathname}#/${route}`;
}

export const quizLink = (quiz: Quiz) => appUrl(`q/${encodeQuiz(quiz)}`);
export const resultLink = (r: QuizResult) => appUrl(`r/${encodeResult(r)}`);

/** Native share sheet when available, otherwise WhatsApp. */
export async function shareText(text: string, url: string): Promise<void> {
  if (navigator.share) {
    try {
      await navigator.share({ text, url });
      return;
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener");
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
