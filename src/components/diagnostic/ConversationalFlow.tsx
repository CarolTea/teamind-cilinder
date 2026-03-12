import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getStep, getNextLevel, getInterstitial, estimateTotalSteps, type Answer } from "@/lib/diagnosticEngine";
import teaHubLogo from "@/assets/tea-hub-logo.png";

interface ConversationalFlowProps {
  onComplete: (answers: Answer[]) => void;
}

type Message = {
  id: string;
  type: "question" | "answer" | "interstitial";
  text: string;
  options?: string[];
};

export default function ConversationalFlow({ onComplete }: ConversationalFlowProps) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [totalSteps, setTotalSteps] = useState(4);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize first question
  useEffect(() => {
    const step = getStep(1, []);
    if (step) {
      setMessages([
        {
          id: "q-1",
          type: "question",
          text: step.question,
          options: step.options,
        },
      ]);
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handleAnswer = async (optionIndex: number, optionLabel: string) => {
    if (isTransitioning) return;
    setIsTransitioning(true);

    const newAnswer: Answer = { level: currentLevel, optionIndex, optionLabel };
    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);
    setCompletedSteps((s) => s + 1);

    // Update total steps estimate
    setTotalSteps(estimateTotalSteps(updatedAnswers));

    // Add user answer message
    const newMessages: Message[] = [
      ...messages.map((m) => (m.id === `q-${currentLevel}` ? { ...m, options: undefined } : m)),
      { id: `a-${currentLevel}`, type: "answer" as const, text: optionLabel },
    ];
    setMessages(newMessages);

    // Check for interstitial
    const interstitial = getInterstitial(currentLevel, updatedAnswers);
    if (interstitial) {
      await delay(800);
      const withInterstitial = [
        ...newMessages,
        { id: `i-${currentLevel}`, type: "interstitial" as const, text: interstitial },
      ];
      setMessages(withInterstitial);
      await delay(2000);
    } else {
      await delay(600);
    }

    const next = getNextLevel(currentLevel, updatedAnswers);
    if (next === "done") {
      onComplete(updatedAnswers);
      return;
    }

    // Get next step
    const nextStep = getStep(next, updatedAnswers);
    if (nextStep) {
      setMessages((prev) => [
        ...prev,
        { id: `q-${next}`, type: "question", text: nextStep.question, options: nextStep.options },
      ]);
      setCurrentLevel(next);
    } else {
      // No step found for this level — skip to next
      // This handles paths that skip level 3 → go straight to investment
      const skipNext = getNextLevel(next, updatedAnswers);
      if (skipNext === "done") {
        onComplete(updatedAnswers);
        return;
      }
      const skipStep = getStep(skipNext as number, updatedAnswers);
      if (skipStep) {
        setMessages((prev) => [
          ...prev,
          { id: `q-${skipNext}`, type: "question", text: skipStep.question, options: skipStep.options },
        ]);
        setCurrentLevel(skipNext as number);
      } else {
        onComplete(updatedAnswers);
      }
    }

    setIsTransitioning(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
        <span className="font-body text-xs tracking-widest uppercase text-muted-foreground">
          Tea Mind Business Hub
        </span>
        <div className="flex items-center gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-6 rounded-full transition-colors duration-500 ${
                i < completedSteps ? "bg-primary" : "bg-border"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 md:px-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <AnimatePresence mode="sync">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {msg.type === "question" && (
                  <div className="space-y-4">
                    <p className="font-display text-xl leading-relaxed text-foreground md:text-2xl">
                      {msg.text}
                    </p>
                    {msg.options && (
                      <div className="space-y-2 pt-2">
                        {msg.options.map((opt, i) => (
                          <motion.button
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 * i, duration: 0.3 }}
                            onClick={() => handleAnswer(i, opt)}
                            disabled={isTransitioning}
                            className="group flex w-full items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 text-left font-body text-sm transition-all hover:border-primary/40 hover:bg-primary/5 hover:shadow-sm disabled:pointer-events-none md:text-base"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-xs text-muted-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                              {String.fromCharCode(65 + i)}
                            </span>
                            <span className="text-foreground/90">{opt}</span>
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {msg.type === "answer" && (
                  <div className="flex justify-end">
                    <div className="rounded-xl bg-primary px-5 py-3 text-sm font-body text-primary-foreground md:text-base">
                      {msg.text}
                    </div>
                  </div>
                )}

                {msg.type === "interstitial" && (
                  <div className="border-l-2 border-tea-gold/40 pl-5 py-2">
                    <p className="font-body text-sm leading-relaxed text-muted-foreground whitespace-pre-line md:text-base">
                      {msg.text}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
