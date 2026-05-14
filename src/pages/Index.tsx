import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import DiagnosticFlow from "@/components/diagnostic/DiagnosticFlow";
import LeadCapture from "@/components/diagnostic/LeadCapture";
import ResultScreen from "@/components/diagnostic/ResultScreen";
import { supabase } from "@/integrations/supabase/client";
import {
  isDualResult,
  type ProgramResult,
  type EntryResult,
  type DiagnosticState,
} from "@/lib/diagnosticEngine";
import type { Json } from "@/integrations/supabase/types";

type Stage = "flow" | "lead" | "result";

const Index = () => {
  const [stage, setStage] = useState<Stage>("flow");
  const [program, setProgram] = useState<ProgramResult | undefined>();
  const [entryResult, setEntryResult] = useState<EntryResult | undefined>();
  const [diagnosticState, setDiagnosticState] = useState<DiagnosticState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleResult = (prog: ProgramResult, state: DiagnosticState) => {
    setProgram(prog);
    setEntryResult(undefined);
    setDiagnosticState(state);
    setStage("lead");
  };

  const handleEntryResult = (entry: EntryResult, state: DiagnosticState) => {
    setEntryResult(entry);
    setProgram(undefined);
    setDiagnosticState(state);
    setStage("lead");
  };

  const handleLeadSubmit = async (name: string, email: string, whatsapp: string) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const recommended = program
        ? isDualResult(program)
          ? program.programs.map((p) => p.program).join(" + ")
          : program.program
        : entryResult?.cards[0]?.name ?? null;

      const { error } = await supabase.from("diagnostic_leads").insert([
        {
          name,
          email,
          whatsapp,
          answers: ({
            ...diagnosticState?.answers,
            subAnswers: diagnosticState?.subAnswers,
          }) as unknown as Json,
          recommended_profile: diagnosticState?.answers.s1 ?? null,
          recommended_program: recommended,
        },
      ]);

      if (error) {
        console.error("Failed to save lead:", error);
        setSubmitError("Não conseguimos enviar seus dados. Verifique sua conexão e tente novamente.");
        return;
      }

      setStage("result");
    } catch (err) {
      console.error("Failed to save lead:", err);
      setSubmitError("Não conseguimos enviar seus dados. Verifique sua conexão e tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setStage("flow");
    setProgram(undefined);
    setEntryResult(undefined);
    setDiagnosticState(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <AnimatePresence mode="wait">
        {stage === "flow" && (
          <DiagnosticFlow key="flow" onResult={handleResult} onEntryResult={handleEntryResult} />
        )}
        {stage === "lead" && (
          <LeadCapture
            key="lead"
            onSubmit={handleLeadSubmit}
            isLoading={isSubmitting}
            errorMessage={submitError}
          />
        )}
        {stage === "result" && (
          <ResultScreen
            key="result"
            program={program}
            entryResult={entryResult}
            onRestart={handleRestart}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;
