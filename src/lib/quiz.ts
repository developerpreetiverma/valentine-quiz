export type Question = {
  /** Editor-only key, never shared in links. */
  id?: string;
  text: string;
  options: string[];
  /** Index of the correct option. */
  correct: number;
  /** Optional sarcastic comeback shown on the first wrong answer. */
  roast?: string;
};

export type Quiz = {
  from: string;
  to: string;
  questions: Question[];
  finalQuestion: string;
  /** How many times the Yes button escapes before it can be clicked. */
  attempts: number;
  yesImage: string;
  noImage: string;
  yesMessage: string;
  noMessage: string;
};

export const LIMITS = {
  minQuestions: 1,
  maxQuestions: 15,
  minOptions: 2,
  maxOptions: 4,
  minAttempts: 3,
  maxAttempts: 15,
};

export const BUILTIN_IMAGES: Record<string, { label: string; file: string }> = {
  happy: { label: "Happy couple", file: "happy.jpeg" },
  angry: { label: "Angry punch", file: "angry.jpeg" },
};

/** Image refs are "builtin:<key>", an http(s) URL, or a data:image URL. */
export function imageSrc(ref: string): string {
  if (ref.startsWith("builtin:")) {
    const img = BUILTIN_IMAGES[ref.slice("builtin:".length)];
    return img ? import.meta.env.BASE_URL + img.file : "";
  }
  if (/^https?:\/\//i.test(ref) || /^data:image\//i.test(ref)) return ref;
  return "";
}

export const DEFAULT_QUESTIONS: Question[] = [
  {
    text: "Who is the most attractive person you know?",
    options: ["You", "Some celebrity", "My ex", "Me, in the mirror"],
    correct: 0,
    roast: "Wrong. The correct answer literally sent you this quiz.",
  },
  {
    text: "When I say “I'm fine”, what do I actually mean?",
    options: ["I'm fine", "I am NOT fine", "I'm hungry", "Nothing, go back to sleep"],
    correct: 1,
    roast: "Rookie mistake. “Fine” has never once meant fine.",
  },
  {
    text: "What's the correct reply to “Do I look okay in this?”",
    options: ["It's alright", "You look perfect", "Maybe change?", "*pretends to be asleep*"],
    correct: 1,
    roast: "Bold choice. Sleep on the couch tonight, bold one.",
  },
  {
    text: "How many times a day do you think about me?",
    options: ["Once", "A few times", "Every single second", "Who are you again?"],
    correct: 2,
    roast: "Interesting. I'll remember that. Forever.",
  },
  {
    text: "Where's the best place for a date?",
    options: ["A fancy restaurant", "Anywhere with you", "My couch, alone", "Wherever the food is free"],
    correct: 1,
    roast: "Cute. Wrong, but cute.",
  },
  {
    text: "Who gets the last slice of pizza?",
    options: ["Me", "You, always", "We split it", "The dog"],
    correct: 1,
    roast: "Oh, so THIS is how it ends.",
  },
  {
    text: "I'm hungry AND angry. What do you do?",
    options: ["Explain calmly why I'm wrong", "Feed me. Immediately.", "Leave the country", "Argue back"],
    correct: 1,
    roast: "Brave of you to choose violence.",
  },
  {
    text: "Who is right in every argument?",
    options: ["Me", "You, my love", "Nobody", "Whoever has the facts"],
    correct: 1,
    roast: "Facts? In THIS relationship? Adorable.",
  },
  {
    text: "Zombie apocalypse. What do you do?",
    options: ["Save you first", "Use you as bait", "Run faster than you", "Join the zombies"],
    correct: 0,
    roast: "Noted. You're on your own when the zombies come.",
  },
  {
    text: "How much do you love me?",
    options: ["A little", "A lot", "More than food", "Infinity + 1"],
    correct: 3,
    roast: "Try again. Think bigger. Much bigger.",
  },
];

export const ROASTS = [
  "Wow. Just… wow.",
  "Are you even trying?",
  "I'm screenshotting this.",
  "That's it, I'm telling your mom.",
  "Interesting answer for someone who wants to stay alive.",
  "Guess who isn't getting snacks today.",
  "Did you answer that with your eyes closed?",
  "Wrong, but I still love you. Barely.",
];

export const PRAISE = [
  "Correct. You may live.",
  "Good answer. Very good answer.",
  "See? You DO pay attention.",
  "Nailed it. Kiss earned.",
  "Right. I'm impressed. A little.",
];

export const DODGE_MESSAGES = [
  "Catch me if you can!",
  "Too slow!",
  "Nope. Try again.",
  "Almost!",
  "Getting closer…",
  "Whoops, missed me!",
  "Not today.",
  "Prove you mean it.",
  "Faster!",
  "Nice try.",
];

export const NO_ESCALATION = [
  "Excuse me? Try that again.",
  "I'm pretending I didn't see that.",
  "The No button is decorative. Please stop.",
  "Okay, now you're just being rude.",
];

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function defaultQuiz(): Quiz {
  return {
    from: "",
    to: "",
    questions: DEFAULT_QUESTIONS.map((q) => ({ ...q, options: [...q.options], id: newId() })),
    finalQuestion: "Will you be my Valentine?",
    attempts: 6,
    yesImage: "builtin:happy",
    noImage: "builtin:angry",
    yesMessage: "I knew you'd say yes.",
    noMessage: "How dare you.",
  };
}

export function demoQuiz(): Quiz {
  return { ...defaultQuiz(), from: "Your Valentine", to: "you" };
}

export function validateQuiz(quiz: Quiz): string[] {
  const errors: string[] = [];
  if (!quiz.from.trim()) errors.push("Add your name.");
  if (!quiz.to.trim()) errors.push("Add your partner's name.");
  if (quiz.questions.length < LIMITS.minQuestions) errors.push("Add at least one question.");
  quiz.questions.forEach((q, i) => {
    const n = i + 1;
    if (!q.text.trim()) errors.push(`Question ${n} needs some text.`);
    if (q.options.some((o) => !o.trim())) errors.push(`Question ${n} has an empty answer.`);
    if (q.options.length < LIMITS.minOptions) errors.push(`Question ${n} needs at least 2 answers.`);
  });
  if (!quiz.finalQuestion.trim()) errors.push("Add the big final question.");
  return errors;
}

export function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
