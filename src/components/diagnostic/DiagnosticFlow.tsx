import { useState, useCallback, useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { motion, AnimatePresence } from "framer-motion";
import {
  createInitialState,
  getScreenData,
  getNextScreen,
  getProgress,
  getInsightForS3,
  getCommitmentEmoji,
  getProgram,
  buildEntryResult,
  getSubQuestions,
  type DiagnosticState,
  type ProgramResult,
  type EntryResult,
  type SubQuestion,
} from "@/lib/diagnosticEngine";
import teaHubLogo from "@/assets/tea-hub-logo.png";
import { ArrowLeft, MessageCircle, Check } from "lucide-react";

interface DiagnosticFlowProps {
  onResult: (program: ProgramResult, state: DiagnosticState) => void;
  onEntryResult: (entry: EntryResult, state: DiagnosticState) => void;
}

export default function DiagnosticFlow({ onResult, onEntryResult }: DiagnosticFlowProps) {
  const [state, setState] = useState<DiagnosticState>(createInitialState);
  const [animKey, setAnimKey] = useState(0);
  // For multi-select sub-questions
  const [multiSelected, setMultiSelected] = useState<string[]>([]);

  // Fire session_start once
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("session_start", { step_id: "welcome" });
  }, []);

  // Fire step_viewed whenever the visible step changes
  const stepKey = state.currentScreen === "s3b"
    ? `s3b_${state.subIndex}`
    : state.currentScreen;
  useEffect(() => {
    trackEvent("step_viewed", { step_id: stepKey });
  }, [stepKey]);

  const screen = getScreenData(state.currentScreen, state);
  const progress = getProgress(state.currentScreen);
  const insight = state.currentScreen === "s3" ? getInsightForS3(state) : null;

  const handleChoice = useCallback((value: string) => {
    const { nextScreen, answerKey } = getNextScreen(state.currentScreen, value, state);
    trackEvent("step_answered", { step_id: state.currentScreen, answer: value });

    const resetSub = ["s1", "study_track", "s2a", "s2b", "s2c", "s3"].includes(state.currentScreen);
    const answers = { ...state.answers };
    if (resetSub) {
      const order = ["s1", "formacao_em_andamento", "s2", "s3", "s4", "inv"];
      for (const key of order.slice(order.indexOf(answerKey) + 1)) delete answers[key];
    }
    if (answerKey !== "__skip__") answers[answerKey] = value;
    const newState: DiagnosticState = {
      ...state,
      subAnswers: resetSub ? {} : state.subAnswers,
      history: [...state.history, state.currentScreen],
      answers,
      currentScreen: nextScreen,
      subIndex: 0,
    };

    if (nextScreen === "s5") {
      const prog = getProgram(newState);
      onResult(prog, newState);
      return;
    }

    if (nextScreen === "s5b") {
      const entry = buildEntryResult(newState);
      onEntryResult(entry, newState);
      return;
    }

    setState(newState);
    setAnimKey((k) => k + 1);
    setMultiSelected([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [state, onResult, onEntryResult]);

  const handleContinue = useCallback(() => {
    handleChoice("");
  }, [handleChoice]);

  const handleSubAnswer = useCallback((value: string | string[]) => {
    const subs = getSubQuestions(state);
    if (!subs) return;

    const subKey = `sub_${state.subIndex}`;
    trackEvent("step_answered", {
      step_id: `s3b_${state.subIndex}`,
      answer: Array.isArray(value) ? value.join(",") : value,
    });
    const newSubAnswers = { ...state.subAnswers, [subKey]: value };

    if (state.subIndex < subs.length - 1) {
      // Next sub-question
      setState({
        ...state,
        subAnswers: newSubAnswers,
        subIndex: state.subIndex + 1,
      });
      setAnimKey((k) => k + 1);
      setMultiSelected([]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // All sub-questions done, go to s4
      const newState: DiagnosticState = {
        ...state,
        history: [...state.history, state.currentScreen],
        subAnswers: newSubAnswers,
        currentScreen: getNextScreen("s3b", "", state).nextScreen,
        subIndex: 0,
      };
      setState(newState);
      setAnimKey((k) => k + 1);
      setMultiSelected([]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [state]);

  const handleBack = useCallback(() => {
    if (state.currentScreen === "s3b" && state.subIndex > 0) {
      // Go back within sub-questions
      setState({ ...state, subIndex: state.subIndex - 1 });
      setAnimKey((k) => k + 1);
      setMultiSelected([]);
      return;
    }

    if (state.history.length === 0) return;
    const newHistory = [...state.history];
    const prev = newHistory.pop()!;

    // If going back to s3b, restore to last sub-question index
    if (prev === "s3b") {
      const subs = getSubQuestions(state);
      setState({
        ...state,
        history: newHistory,
        currentScreen: prev,
        subIndex: subs ? subs.length - 1 : 0,
      });
    } else {
      setState({ ...state, history: newHistory, currentScreen: prev, subIndex: 0 });
    }
    setAnimKey((k) => k + 1);
    setMultiSelected([]);
  }, [state]);

  const toggleMultiSelect = (key: string) => {
    const exclusive = screen?.subQuestion?.exclusiveKey;
    setMultiSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key)
        : key === exclusive ? [key] : [...prev.filter(k => k !== exclusive), key]
    );
  };

  // Welcome screen
  if (state.currentScreen === "welcome") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          className="w-full max-w-[560px] text-center"
        >
          <img src={teaHubLogo} alt="Tea Mind Business Hub" className="mx-auto mb-12 h-10 w-auto" />

          <div className="mb-5 flex items-center justify-center gap-[10px] font-body text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            <span className="block h-px w-6 bg-accent" />
            Diagnóstico Estratégico Tea Mind
            <span className="block h-px w-6 bg-accent" />
          </div>

          <h1 className="mb-5 font-display text-[clamp(28px,4.5vw,42px)] font-light leading-[1.2] text-foreground">
            Descubra qual dos nossos programas é mais adequado para o seu perfil no <em className="not-italic text-accent">mercado do chá</em>.
          </h1>

          <p className="mx-auto mb-10 max-w-[440px] font-body text-[15px] leading-[1.75] text-muted-foreground">
            Para quem deseja atuar, desenvolver projetos ou empreender.
          </p>

          <button
            onClick={() => {
              setState({ ...state, currentScreen: "s1" });
              setAnimKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 rounded-sm bg-foreground px-8 py-4 font-body text-[13px] font-medium uppercase tracking-[0.12em] text-background transition-all hover:-translate-y-px hover:bg-accent"
          >
            Começar diagnóstico
            <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
          </button>
        </motion.div>
      </div>
    );
  }

  if (!screen) return null;

  return (
    <div className="flex min-h-screen flex-col items-center px-6 py-6">
      {/* Logo */}
      <div className="mb-14 text-center">
        <img src={teaHubLogo} alt="Tea Mind Business Hub" className="mx-auto h-8 w-auto opacity-60" />
      </div>

      {/* Progress */}
      <div className="relative mb-12 w-full max-w-[680px]">
        <span className="absolute -top-5 right-0 font-body text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {progress.label}
        </span>
        <div className="h-[2px] w-full bg-border">
          <div
            className="h-full bg-accent transition-all duration-600"
            style={{ width: `${progress.pct}%`, transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)" }}
          />
        </div>
      </div>

      {/* Screen content */}
      <div className="w-full max-w-[680px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={animKey}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* Back button */}
            {screen.showBack && (
              <button
                onClick={handleBack}
                className="mb-8 flex items-center gap-2 font-body text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar
              </button>
            )}

            {/* Sub-question progress indicator */}
            {screen.type === "subquestion" && screen.subProgress && (
              <div className="mb-4 font-body text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {screen.subProgress.current} de {screen.subProgress.total}
              </div>
            )}

            {/* Eyebrow */}
            <div className="mb-4 flex items-center gap-[10px] font-body text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
              <span className="block h-px w-6 bg-accent" />
              {screen.eyebrow}
            </div>

            {/* Question */}
            <h1
              className="mb-3 font-display text-[clamp(26px,4vw,38px)] font-light leading-[1.25] text-foreground [&_em]:not-italic [&_em]:text-accent"
              dangerouslySetInnerHTML={{ __html: screen.question }}
            />

            {/* Insight box (S3 only) */}
            {insight && (
              <div className="mb-9 rounded-r border-l-2 border-accent/40 bg-accent/[0.06] px-5 py-4">
                <p className="font-display text-base italic leading-relaxed text-foreground/70">
                  {insight}
                </p>
              </div>
            )}

            {/* Subtitle */}
            {screen.subtitle && (
              <p className="mb-10 max-w-[520px] font-body text-sm leading-relaxed text-muted-foreground">
                {screen.subtitle}
              </p>
            )}

            {/* Standard options */}
            {screen.type === "options" && screen.options && (
              <div className="flex flex-col gap-[10px]">
                {screen.options.map((opt, i) => (
                  <button
                    key={opt.key}
                    onClick={() => handleChoice(opt.key)}
                    className="group relative flex w-full items-start gap-4 overflow-hidden rounded-sm border border-border bg-card px-[22px] py-[18px] text-left transition-all hover:translate-x-1 hover:border-accent/40"
                  >
                    <span className="absolute bottom-0 left-0 top-0 w-0 bg-accent transition-all group-hover:w-[3px]" />
                    <span className="mt-px flex h-[26px] w-[26px] min-w-[26px] items-center justify-center rounded-full border border-border text-[11px] font-medium text-muted-foreground transition-all group-hover:border-accent group-hover:bg-accent/[0.06] group-hover:text-accent">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <div className="flex-1">
                      <div className="mb-[3px] text-[15px] font-medium leading-tight text-foreground">
                        {opt.title}
                      </div>
                      <div className="text-[13px] leading-snug text-muted-foreground">
                        {opt.desc}
                      </div>
                    </div>
                    {opt.tag && (
                      <span className="mt-[2px] shrink-0 self-start rounded-full bg-primary/10 px-2 py-[3px] text-[10px] font-medium uppercase tracking-[0.1em] text-primary">
                        {opt.tag}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Sub-question options */}
            {screen.type === "subquestion" && screen.subQuestion && (
              <div className="flex flex-col gap-[10px]">
                {screen.subQuestion.multiSelect ? (
                  <>
                    {screen.subQuestion.options.map((opt) => {
                      const isSelected = multiSelected.includes(opt.key);
                      return (
                        <button
                          key={opt.key}
                          onClick={() => toggleMultiSelect(opt.key)}
                          className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-sm border px-[22px] py-[16px] text-left transition-all hover:border-accent/40 ${
                            isSelected ? "border-accent bg-accent/[0.06]" : "border-border bg-card"
                          }`}
                        >
                          <span className={`flex h-5 w-5 min-w-[20px] items-center justify-center rounded border transition-all ${
                            isSelected ? "border-accent bg-accent text-background" : "border-border"
                          }`}>
                            {isSelected && <Check className="h-3 w-3" />}
                          </span>
                          {opt.desc ? (
                        <span className="block">
                          <strong className="block text-[14px] font-semibold text-foreground">{opt.label}</strong>
                          <span className="mt-1 block text-[13px] font-normal leading-relaxed text-muted-foreground">{opt.desc}</span>
                        </span>
                      ) : <span className="text-[14px] font-medium text-foreground">{opt.label}</span>}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => {
                        if (multiSelected.length > 0) handleSubAnswer(multiSelected);
                      }}
                      disabled={multiSelected.length === 0}
                      className="mt-2 rounded-sm bg-foreground px-7 py-3.5 font-body text-[13px] font-medium uppercase tracking-[0.1em] text-background transition-all hover:-translate-y-px hover:bg-accent disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-foreground"
                    >
                      Próxima
                    </button>
                  </>
                ) : (
                  screen.subQuestion.options.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => handleSubAnswer(opt.key)}
                      className="group relative flex w-full items-center gap-4 overflow-hidden rounded-sm border border-border bg-card px-[22px] py-[16px] text-left transition-all hover:translate-x-1 hover:border-accent/40"
                    >
                      <span className="absolute bottom-0 left-0 top-0 w-0 bg-accent transition-all group-hover:w-[3px]" />
                      {opt.desc ? (
                        <span className="block">
                          <strong className="block text-[14px] font-semibold text-foreground">{opt.label}</strong>
                          <span className="mt-1 block text-[13px] font-normal leading-relaxed text-muted-foreground">{opt.desc}</span>
                        </span>
                      ) : <span className="text-[14px] font-medium text-foreground">{opt.label}</span>}
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Commitment grid */}
            {screen.type === "commitment" && screen.options && (
              <div className="grid grid-cols-2 gap-[10px] max-[480px]:grid-cols-1">
                {screen.options.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => handleChoice(opt.key)}
                    className="rounded-sm border border-border bg-card px-5 py-5 text-center transition-all hover:border-accent/40 hover:bg-accent/[0.03]"
                  >
                    <span className="mb-[10px] block text-[22px]">{getCommitmentEmoji(opt.key)}</span>
                    <div className="mb-[6px] text-sm font-medium text-foreground">{opt.title}</div>
                    <div className="text-xs leading-snug text-muted-foreground">{opt.desc}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Investment options */}
            {screen.type === "investment" && screen.options && (
              <div className="flex flex-col gap-[10px]">
                {screen.options.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => handleChoice(opt.key)}
                    className="group relative flex w-full items-center gap-4 overflow-hidden rounded-sm border border-border bg-card px-[22px] py-4 text-left transition-all hover:translate-x-1 hover:border-accent/40"
                  >
                    <span className="absolute bottom-0 left-0 top-0 w-0 bg-accent transition-all group-hover:w-[3px]" />
                    <div className="flex-1">
                      <div className="mb-[3px] font-display text-xl text-accent">{opt.title}</div>
                      <div className="text-sm leading-snug text-foreground/75">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Informational screen (e.g. s4a) */}
            {screen.type === "informational" && (
              <div className="flex flex-col gap-6">
                {screen.bodyText && screen.bodyText.map((text, i) => (
                  <p key={i} className="font-body text-[15px] leading-[1.75] text-muted-foreground">
                    {text}
                  </p>
                ))}
                <button
                  onClick={handleContinue}
                  className="mt-4 inline-flex w-fit items-center gap-2 rounded-sm bg-foreground px-8 py-4 font-body text-[13px] font-medium uppercase tracking-[0.12em] text-background transition-all hover:-translate-y-px hover:bg-accent"
                >
                  Continuar
                  <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                </button>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* WhatsApp floating button */}
      {state.currentScreen === "s4b" && (
        <a
          href="https://wa.me/5521981126981"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110"
          aria-label="Fale conosco no WhatsApp"
        >
          <MessageCircle className="h-7 w-7" />
        </a>
      )}
    </div>
  );
}
