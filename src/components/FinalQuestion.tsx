import { useEffect, useRef, useState } from "react";
import { Heart } from "./Hearts";
import { DODGE_MESSAGES, NO_ESCALATION, imageSrc, pick, type Quiz } from "../lib/quiz";

type Props = {
  quiz: Quiz;
  onYes: (result: { chases: number; nos: number }) => void;
};

/**
 * The big question. The Yes button runs away until it has been chased `quiz.attempts` times —
 * only someone who really wants to say Yes will keep trying.
 *
 * The dodging works on the real DOM node (position: fixed), so this card must not have
 * transformed or filtered ancestors, or `fixed` would be relative to them instead of the viewport.
 */
export function FinalQuestion({ quiz, onYes }: Props) {
  const yesRef = useRef<HTMLButtonElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const onYesRef = useRef(onYes);
  const nosRef = useRef(0);
  const [unlocked, setUnlocked] = useState(false);
  const [nos, setNos] = useState(0);

  onYesRef.current = onYes;

  useEffect(() => {
    const yesBtn = yesRef.current!;
    const message = messageRef.current!;
    let dodgeEnabled = false; // controls hover/move dodging
    let attempts = 0; // count attempts to click Yes
    let isUnlocked = false; // after enough attempts, allow real click
    let messageTimeout: number | undefined;
    let flashTimeout: number | undefined;

    function showDodgeMessage() {
      message.textContent = pick(DODGE_MESSAGES);
      const rect = yesBtn.getBoundingClientRect();
      const half = message.offsetWidth / 2 + 8;
      const x = Math.min(window.innerWidth - half, Math.max(half, rect.left + rect.width / 2));
      const y = rect.bottom + 40 > window.innerHeight ? rect.top - 36 : rect.bottom + 10;
      message.style.left = `${x}px`;
      message.style.top = `${y}px`;
      message.classList.add("show");
      window.clearTimeout(messageTimeout);
      messageTimeout = window.setTimeout(() => message.classList.remove("show"), 1000);
    }

    function jumpToRandomSpot() {
      const padding = 12;
      const { width, height } = yesBtn.getBoundingClientRect();
      const maxLeft = Math.max(0, window.innerWidth - width - padding * 2);
      const maxTop = Math.max(0, window.innerHeight - height - padding * 2);
      yesBtn.style.left = `${padding + Math.random() * maxLeft}px`;
      yesBtn.style.top = `${padding + Math.random() * maxTop}px`;
    }

    function registerAttempt() {
      attempts++;
      showDodgeMessage();
      if (attempts < quiz.attempts) jumpToRandomSpot();
      else unlock();
    }

    function onYesAttempt(ev: Event) {
      // Once unlocked, let the click happen
      if (isUnlocked) return;
      ev.preventDefault();
      ev.stopPropagation();

      // First attempt: switch to fixed so it can move anywhere on screen
      if (!dodgeEnabled) {
        dodgeEnabled = true;
        const r = yesBtn.getBoundingClientRect();
        yesBtn.classList.add("dodging");
        yesBtn.style.left = `${r.left}px`;
        yesBtn.style.top = `${r.top}px`;
      }
      registerAttempt();
    }

    function onHoverMove() {
      if (dodgeEnabled && !isUnlocked) registerAttempt();
    }

    function unlock() {
      isUnlocked = true;
      dodgeEnabled = false;
      message.classList.remove("show");
      removeDodgeListeners();
      yesBtn.classList.add("unlocked");
      flashTimeout = window.setTimeout(() => yesBtn.classList.remove("unlocked"), 800);
      setUnlocked(true);
    }

    function onClick() {
      if (isUnlocked) onYesRef.current({ chases: attempts, nos: nosRef.current });
    }

    function onResize() {
      if (dodgeEnabled && !isUnlocked) jumpToRandomSpot();
    }

    function removeDodgeListeners() {
      yesBtn.removeEventListener("mousedown", onYesAttempt);
      yesBtn.removeEventListener("mouseenter", onHoverMove);
      yesBtn.removeEventListener("mousemove", onHoverMove);
      yesBtn.removeEventListener("touchstart", onYesAttempt);
    }

    yesBtn.addEventListener("mousedown", onYesAttempt);
    yesBtn.addEventListener("mouseenter", onHoverMove);
    yesBtn.addEventListener("mousemove", onHoverMove);
    yesBtn.addEventListener("touchstart", onYesAttempt, { passive: false });
    yesBtn.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);

    return () => {
      removeDodgeListeners();
      yesBtn.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(messageTimeout);
      window.clearTimeout(flashTimeout);
      yesBtn.classList.remove("dodging", "unlocked");
      yesBtn.style.left = yesBtn.style.top = "";
    };
  }, [quiz.attempts]);

  function sayNo() {
    nosRef.current++;
    setNos(nosRef.current);
  }

  const noImage = imageSrc(quiz.noImage);
  const angryText = nos <= 1 ? quiz.noMessage || NO_ESCALATION[0] : NO_ESCALATION[(nos - 2) % NO_ESCALATION.length];

  return (
    <main className="card narrow center final-card">
      <Heart size={44} className="icon-heart beat" />
      <p className="eyebrow">The final question</p>
      <h1 className="title">{quiz.finalQuestion}</h1>
      <p className="muted tiny">{unlocked ? "Okay, you've proven it. Click it." : "Choose wisely."}</p>

      <div className="yes-no">
        <button ref={yesRef} className="btn yes lg">
          Yes
        </button>
        <button className="btn no lg" onClick={sayNo}>
          No
        </button>
      </div>

      {nos > 0 && (
        <div className="angry pop" key={nos}>
          <h3>{angryText}</h3>
          {noImage && <img src={noImage} alt="" className="reaction-img" />}
        </div>
      )}

      <div ref={messageRef} className="dodge-message" aria-live="polite" />
    </main>
  );
}
