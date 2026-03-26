import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import DiagnosticFlow from "@/components/diagnostic/DiagnosticFlow";
import LeadCapture from "@/components/diagnostic/LeadCapture";
import ResultScreen from "@/components/diagnostic/ResultScreen";
import { supabase } from "@/integrations/supabase/client";
import type { ProgramData, EntryResult, DiagnosticState } from "@/lib/diagnosticEngine";
import type { Json } from "@/integrations/supabase/types";

type Stage = "flow" | "lead" | "result";

const Index = () => {
  const [stage, setStage] = useState<Stage>("flow");
  const [program, setProgram] = useState<ProgramData | undefined>();
  const [entryResult, setEntryResult] = useState<EntryResult | undefined>();
  const [diagnosticState, setDiagnosticState] = useState<DiagnosticState | null>(null);

  const handleResult = (prog: ProgramData, state: DiagnosticState) => {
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
    try {
      await supabase.from("diagnostic_leads").insert([{
        name,
        email,
        whatsapp,
        answers: ({ ...diagnosticState?.answers, subAnswers: diagnosticState?.subAnswers } ?? {}) as unknown as Json,
        recommended_profile: diagnosticState?.answers.s1 ?? null,
        recommended_program: program?.program ?? entryResult?.cards[0]?.name ?? null,
      }]);
    } catch (err) {
      console.error("Failed to save lead:", err);
    }
    setStage("result");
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
          <LeadCapture key="lead" onSubmit={handleLeadSubmit} />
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
