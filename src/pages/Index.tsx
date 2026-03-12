import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import WelcomeScreen from "@/components/diagnostic/WelcomeScreen";
import ConversationalFlow from "@/components/diagnostic/ConversationalFlow";
import LeadCapture from "@/components/diagnostic/LeadCapture";
import ResultScreen from "@/components/diagnostic/ResultScreen";
import { computeResult, type Answer, type DiagnosticResult } from "@/lib/diagnosticEngine";
import { supabase } from "@/integrations/supabase/client";

type Stage = "welcome" | "flow" | "lead" | "result";

const Index = () => {
  const [stage, setStage] = useState<Stage>("welcome");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [userName, setUserName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRestart = () => {
    setStage("welcome");
    setAnswers([]);
    setResult(null);
    setUserName("");
  };

  const handleFlowComplete = (completedAnswers: Answer[]) => {
    setAnswers(completedAnswers);
    setResult(computeResult(completedAnswers));
    setStage("lead");
  };

  const handleLeadSubmit = async (name: string, email: string) => {
    if (!result) return;
    setIsSubmitting(true);
    setUserName(name);

    try {
      await supabase.from("diagnostic_leads").insert([{
        name,
        email,
        answers: answers as unknown as import("@/integrations/supabase/types").Json,
        recommended_profile: result.profile,
        recommended_program: result.mainProgram.name,
      }]);
    } catch (err) {
      console.error("Failed to save lead:", err);
    }

    setIsSubmitting(false);
    setStage("result");
  };

  return (
    <div className="min-h-screen bg-background">
      <AnimatePresence mode="wait">
        {stage === "welcome" && (
          <WelcomeScreen key="welcome" onStart={() => setStage("flow")} />
        )}
        {stage === "flow" && (
          <ConversationalFlow key="flow" onComplete={handleFlowComplete} />
        )}
        {stage === "lead" && (
          <LeadCapture key="lead" onSubmit={handleLeadSubmit} isLoading={isSubmitting} />
        )}
        {stage === "result" && result && (
          <ResultScreen key="result" result={result} userName={userName} onRestart={handleRestart} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;
