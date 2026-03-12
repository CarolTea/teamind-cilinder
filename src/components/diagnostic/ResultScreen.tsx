import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, ExternalLink, RotateCcw } from "lucide-react";
import type { DiagnosticResult, Program } from "@/lib/diagnosticEngine";
import { getProfileLabel } from "@/lib/diagnosticEngine";
import teaHubLogoGold from "@/assets/tea-hub-logo-gold.png";

interface ResultScreenProps {
  result: DiagnosticResult;
  userName: string;
  onRestart?: () => void;
}

function ProgramCard({ program, isPrimary }: { program: Program; isPrimary?: boolean }) {
  return (
    <Card
      className={`overflow-hidden transition-shadow hover:shadow-md ${
        isPrimary ? "border-primary/30 bg-card shadow-sm" : "border-border/50 bg-card/60"
      }`}
    >
      <CardContent className={isPrimary ? "p-6 md:p-8" : "p-5 md:p-6"}>
        <h4
          className={`font-display font-semibold text-foreground ${
            isPrimary ? "text-xl md:text-2xl" : "text-lg"
          }`}
        >
          {program.name}
        </h4>
        <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground md:text-base">
          {program.description}
        </p>
        <p className={`mt-4 font-body font-semibold text-foreground ${isPrimary ? "text-lg" : "text-base"}`}>
          Investimento: {program.price}
        </p>
        <Button
          asChild
          size={isPrimary ? "lg" : "default"}
          className={`mt-4 rounded-xl font-body font-medium ${
            isPrimary ? "w-full py-6 text-base" : ""
          }`}
          variant={isPrimary ? "default" : "outline"}
        >
          <a href={program.url} target="_blank" rel="noopener noreferrer">
            {program.cta}
            {isPrimary ? <ArrowRight className="ml-2 h-4 w-4" /> : <ExternalLink className="ml-2 h-3 w-3" />}
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}

export default function ResultScreen({ result, userName, onRestart }: ResultScreenProps) {
  const firstName = userName.split(" ")[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen px-4 py-10 md:px-8 md:py-16"
    >
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-10 text-center"
        >
          <span className="font-body text-xs tracking-widest uppercase text-muted-foreground">
            Tea Mind Business Hub
          </span>
          <div className="mt-6 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Leaf className="h-7 w-7 text-primary" />
            </div>
          </div>
          <h2 className="mt-4 font-display text-3xl font-semibold text-foreground md:text-4xl">
            {firstName}, aqui está seu diagnóstico
          </h2>
          <div className="mt-3 inline-block rounded-full bg-primary/10 px-4 py-1">
            <span className="font-body text-sm font-medium text-primary">
              {getProfileLabel(result.profile)}
            </span>
          </div>
        </motion.div>

        {/* Block 1 — Momento */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <h3 className="mb-3 font-display text-xl font-semibold text-foreground md:text-2xl">
            Seu momento no mercado do chá
          </h3>
          <p className="font-body text-sm leading-relaxed text-muted-foreground md:text-base">
            {result.moment}
          </p>
        </motion.div>

        {/* Block 2 — Próximo passo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-10"
        >
          <h3 className="mb-3 font-display text-xl font-semibold text-foreground md:text-2xl">
            O próximo passo recomendado
          </h3>
          <p className="font-body text-sm leading-relaxed text-muted-foreground md:text-base">
            {result.nextStep}
          </p>
        </motion.div>

        {/* Block 3 — Programa principal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-4"
        >
          <ProgramCard program={result.mainProgram} isPrimary />
        </motion.div>

        {/* Authority line */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="mb-10 text-center font-body text-xs text-muted-foreground italic"
        >
          {result.authorityLine}
        </motion.p>

        {/* Block 4 — Alternatives */}
        {result.alternatives.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
          >
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground md:text-xl">
              Outros caminhos que podem fazer sentido no futuro
            </h3>
            <div className="space-y-3">
              {result.alternatives.map((alt) => (
                <ProgramCard key={alt.name} program={alt} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="mt-16 border-t border-border/50 pt-8 text-center"
        >
          {onRestart && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRestart}
              className="mb-6 font-body text-muted-foreground"
            >
              <RotateCcw className="mr-2 h-3.5 w-3.5" />
              Refazer diagnóstico
            </Button>
          )}
          <p className="font-body text-xs tracking-widest uppercase text-muted-foreground">
            Tea Mind Business Hub
          </p>
          <p className="mt-2 font-body text-xs text-muted-foreground">
            Diagnóstico profissional para o mercado de chá
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
