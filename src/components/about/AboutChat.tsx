import { useLanguage } from "../../i18n/context";
import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { LuEllipsis, LuMessageCircle, LuRotateCcw, LuSparkles, LuUserRound } from "react-icons/lu";
import { getAboutChatSuggestions, initialAboutChatQuestion } from "../../data/aboutChat";
import type { AboutChatQuestion } from "../../data/aboutChat";
import "./AboutChat.css";

const INITIAL_HISTORY = [initialAboutChatQuestion];
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function Message({ visitor = false, animate = false, children }: {
  visitor?: boolean;
  animate?: boolean;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const Icon = visitor ? LuUserRound : LuSparkles;
  return (
    <div className={`about-chat-message about-chat-message--${visitor ? "visitor" : "assistant"}${animate ? " about-chat-message--enter" : ""}`}>
      <span className="about-chat-avatar"><Icon aria-hidden="true" /></span>
      <div className="about-chat-bubble">
        <span className="about-chat-sr-only">{visitor ? t("Frage: ") : t("Assistent: ")}</span>
        {children}
      </div>
    </div>
  );
}

function StreamingAnswer({ question, onFinish, mobile }: {
  question: AboutChatQuestion;
  onFinish: (question: AboutChatQuestion) => void;
  mobile: boolean;
}) {
  const { content } = useLanguage();
  const [wordCount, setWordCount] = useState(0);
  const words = content(question.answer).split(/\s+/);
  const answerLength = useRef(words.length);
  useLayoutEffect(() => { answerLength.current = words.length; }, [words.length]);

  useEffect(() => {
    const motion = window.matchMedia(REDUCED_MOTION);
    let timer: number;
    let nextWord = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      onFinish(question);
    };
    const revealWord = () => {
      nextWord += 1;
      if (nextWord >= answerLength.current) {
        finish();
        return;
      }
      setWordCount(nextWord);
      timer = window.setTimeout(revealWord, 32);
    };
    const onMotionChange = () => {
      if (motion.matches) finish();
    };
    const onVisibilityChange = () => {
      window.clearTimeout(timer);
      if (!document.hidden && !finished) {
        timer = window.setTimeout(revealWord, nextWord === 0 ? 490 : 32);
      }
    };

    if (!mobile || !document.hidden || motion.matches) {
      timer = window.setTimeout(motion.matches ? finish : revealWord, motion.matches ? 0 : 490);
    }
    motion.addEventListener("change", onMotionChange);
    if (mobile) document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", onMotionChange);
      if (mobile) document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [question, onFinish, mobile]);

  return (
    <div aria-hidden="true">
      <Message>
        {words.slice(0, wordCount).join(" ") || <span className="about-chat-typing"><i /><i /><i /></span>}
      </Message>
    </div>
  );
}

export default function AboutChat({ mobile = false }: { mobile?: boolean } = {}) {
  const { t, content } = useLanguage();
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [pending, setPending] = useState<AboutChatQuestion | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const busy = useRef(false);
  const following = useRef(false);
  const lastScrollTop = useRef(0);
  const scrollport = useRef<HTMLDivElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const resetButton = useRef<HTMLButtonElement>(null);
  const suggestionsPanel = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const titleId = useId();
  const suggestions = getAboutChatSuggestions(history);
  const latest = history[history.length - 1];

  useEffect(() => {
    const viewport = scrollport.current;
    if (!viewport || mobile || CSS.supports("overscroll-behavior-y", "contain")) return;
    // Older WebKit needs a local fallback for the desktop scroll-chain boundary.
    const containWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? parseFloat(getComputedStyle(viewport).lineHeight)
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? viewport.clientHeight : 1;
      const next = viewport.scrollTop + event.deltaY * unit;
      const end = viewport.scrollHeight - viewport.clientHeight;
      if (next < 0 || next > end) {
        event.preventDefault();
        viewport.scrollTop = Math.max(0, Math.min(next, end));
      }
    };
    viewport.addEventListener("wheel", containWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", containWheel);
  }, [mobile]);

  useLayoutEffect(() => {
    if (menuOpen) resetButton.current?.focus({ preventScroll: true });
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setMenuOpen(false);
      menuButton.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  useLayoutEffect(() => {
    const viewport = scrollport.current;
    const content = messages.current;
    if (!viewport || !content) return;
    const observer = new ResizeObserver(() => {
      if (following.current) viewport.scrollTop = viewport.scrollHeight;
    });
    observer.observe(content);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!pending) busy.current = false;
    const viewport = scrollport.current;
    if (viewport && following.current) {
      viewport.scrollTop = viewport.scrollHeight;
    }
    const panel = suggestionsPanel.current;
    if (!pending && document.activeElement === panel) {
      panel?.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [history, pending]);

  const finishAnswer = useCallback((question: AboutChatQuestion) => {
    if (!busy.current) return;
    setHistory(current => [...current, question]);
    setPending(null);
  }, []);

  function ask(question: AboutChatQuestion) {
    if (busy.current || history.includes(question)) return;
    busy.current = true;
    following.current = true;
    const panel = suggestionsPanel.current;
    if (panel?.contains(document.activeElement)) panel.focus({ preventScroll: true });

    if (window.matchMedia(REDUCED_MOTION).matches) {
      finishAnswer(question);
    } else {
      setPending(question);
    }
  }

  function reset() {
    busy.current = false;
    following.current = false;
    lastScrollTop.current = 0;
    setPending(null);
    setHistory(INITIAL_HISTORY);
    setMenuOpen(false);
    if (scrollport.current) scrollport.current.scrollTop = 0;
    menuButton.current?.focus({ preventScroll: true });
  }

  return (
    <div className={`about-chat${mobile ? " about-chat--mobile" : ""}`} role="region" aria-labelledby={titleId}>
      <div className="about-chat-header">
        <LuSparkles aria-hidden="true" />
        <span id={titleId}>{t("Über mich – Assistent")}</span>
        <div
          className="about-chat-menu"
          ref={menu}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
          }}
        >
          <button
            type="button"
            className="about-chat-menu-toggle"
            ref={menuButton}
            aria-label={t("Chat-Menü")}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen(open => !open)}
            onKeyDown={event => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              event.preventDefault();
              if (menuOpen) resetButton.current?.focus({ preventScroll: true });
              else setMenuOpen(true);
            }}
          >
            <LuEllipsis aria-hidden="true" />
          </button>
          <div className="about-chat-dropdown" id={menuId} role="menu" aria-label={t("Chat-Menü")} hidden={!menuOpen}>
            <button type="button" ref={resetButton} role="menuitem" tabIndex={-1} onClick={reset}>
              <LuRotateCcw aria-hidden="true" />
              <span>{t("Chat zurücksetzen")}</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className="about-chat-scroll"
        ref={scrollport}
        role="region"
        tabIndex={0}
        aria-label={t("Chatverlauf")}
        onScroll={event => {
          const viewport = event.currentTarget;
          // A delayed scroll event may arrive after the streaming text has grown.
          // Keep following forward movement; only moving up leaves the live end.
          following.current = viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= 12
            || (following.current && viewport.scrollTop >= lastScrollTop.current);
          lastScrollTop.current = viewport.scrollTop;
        }}
      >
        <div className="about-chat-messages" ref={messages}>
          {(pending ? [...history, pending] : history).map((question, index) => (
            <Fragment key={question.id}>
              <Message visitor animate={index > 0}>{content(question.question)}</Message>
              {question === pending
                ? <StreamingAnswer question={question} onFinish={finishAnswer} mobile={mobile} />
                : <Message>{content(question.answer)}</Message>}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="about-chat-footer" ref={suggestionsPanel} tabIndex={-1} role="group" aria-label={t("Weitere Fragen (Auswahl)")}>
        <div className="about-chat-label"><LuMessageCircle aria-hidden="true" /> {t("Weitere Fragen (Auswahl)")}</div>
        <div className="about-chat-suggestions" key={latest.id} data-busy={Boolean(pending)}>
          {suggestions.length ? suggestions.map(question => (
            <button type="button" key={question.id} aria-disabled={Boolean(pending)} tabIndex={pending ? -1 : undefined} onClick={() => ask(question)}>
              <LuMessageCircle aria-hidden="true" />
              <span>{content(question.question)}</span>
            </button>
          )) : (
            <button type="button" onClick={reset}>
              <LuRotateCcw aria-hidden="true" />
              <span>{t("Chat neu starten")}</span>
            </button>
          )}
        </div>
      </div>
      <div className="about-chat-sr-only" role="status" aria-atomic="true">
        {latest !== initialAboutChatQuestion ? `${t("Assistent: ")}${content(latest.answer)}` : ""}
      </div>
    </div>
  );
}
