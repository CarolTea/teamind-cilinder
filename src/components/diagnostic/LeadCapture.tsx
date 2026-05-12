import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface LeadCaptureProps {
  onSubmit: (name: string, email: string, whatsapp: string) => void;
  isLoading?: boolean;
}

const SP_FORM_ID = "d1846bb1bc7c9cdf9912aafef53c8b526b701e26ab424ca0b4da26f05d529f14";
const SP_LOADER_SRC = "//web.webformscr.com/apps/fc3/build/loader.js";
const SP_FALLBACK_URL = `https://forms.sendpulse.com/${SP_FORM_ID}`;

export default function LeadCapture({ onSubmit, isLoading }: LeadCaptureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const script = document.createElement("script");
    script.src = SP_LOADER_SRC;
    script.async = true;
    script.setAttribute("sp-form-id", SP_FORM_ID);
    container.appendChild(script);

    const timer = window.setTimeout(() => {
      // If loader hasn't injected anything beyond the script tag, show fallback link.
      if (container.childElementCount <= 1) {
        setShowFallback(true);
      }
    }, 5000);

    return () => {
      window.clearTimeout(timer);
      container.innerHTML = "";
    };
  }, []);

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

        <div className="rounded-lg border border-border bg-card p-4">
          <div ref={containerRef} />
          {showFallback && (
            <div className="mt-4 text-center">
              <p className="mb-2 font-body text-sm text-muted-foreground">
                Formulário demorando para carregar?
              </p>
              <a
                href={SP_FALLBACK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-sm text-accent underline"
              >
                Abrir em nova janela
              </a>
            </div>
          )}
        </div>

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
