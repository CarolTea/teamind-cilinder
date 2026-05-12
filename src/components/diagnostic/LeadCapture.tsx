import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface LeadCaptureProps {
  onSubmit: (name: string, email: string, whatsapp: string) => void;
  isLoading?: boolean;
}

const SP_FORM_ID = "d1846bb1bc7c9cdf9912aafef53c8b526b701e26ab424ca0b4da26f05d529f14";
const SP_FORM_URL = `https://forms.sendpulse.com/${SP_FORM_ID}`;

export default function LeadCapture({ onSubmit, isLoading }: LeadCaptureProps) {
  const [iframeFailed, setIframeFailed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-screen flex-col items-center justify-center px-6 py-10"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="mb-2 text-center">
          <span className="font-body text-xs tracking-widest uppercase text-muted-foreground">
            Tea Mind Business Hub
          </span>
        </div>

        <h2 className="mb-3 text-center font-display text-3xl font-semibold text-foreground md:text-4xl">
          Seu diagnóstico está pronto
        </h2>

        <p className="mb-8 text-center font-body text-base text-muted-foreground">
          Preencha seus dados abaixo para receber seu diagnóstico completo e personalizado por email.
        </p>

        {!iframeFailed ? (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <iframe
              src={SP_FORM_URL}
              title="Formulário de inscrição"
              className="h-[560px] w-full"
              onError={() => setIframeFailed(true)}
            />
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card p-6 text-center">
            <p className="mb-4 font-body text-sm text-muted-foreground">
              Não foi possível carregar o formulário aqui.
            </p>
            <a
              href={SP_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-accent underline"
            >
              Abrir formulário em nova janela
            </a>
          </div>
        )}

        <Button
          type="button"
          onClick={() => onSubmit("", "", "")}
          disabled={isLoading}
          size="lg"
          variant="outline"
          className="mt-6 w-full rounded-xl py-6 font-body text-base font-medium"
        >
          {isLoading ? "Processando..." : "Já preenchi — ver meu diagnóstico"}
        </Button>

        <p className="mt-6 text-center font-body text-xs text-muted-foreground">
          Seus dados são tratados com total privacidade.
        </p>
      </motion.div>
    </motion.div>
  );
}
