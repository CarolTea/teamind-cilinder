import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface LeadCaptureProps {
  onSubmit: (name: string, email: string, whatsapp: string) => void;
  isLoading?: boolean;
}

const SP_FORM_ID = "d1846bb1bc7c9cdf9912aafef53c8b526b701e26ab424ca0b4da26f05d529f14";
const SP_LOADER_SRC = "https://web.webformscr.com/apps/fc3/build/loader.js";

declare global {
  interface Window {
    __sp_loader_loaded?: boolean;
    SP?: { forms?: { render?: () => void } };
  }
}

export default function LeadCapture({ onSubmit, isLoading }: LeadCaptureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    const target = containerRef.current;
    if (!target) return;

    // Insert the SendPulse marker script tag inside the container.
    // The loader scans for any <script sp-form-id="..."> and renders the form
    // immediately next to it.
    target.innerHTML = `<script async src="${SP_LOADER_SRC}" sp-form-id="${SP_FORM_ID}"></script>`;

    // Re-execute the inserted script (innerHTML doesn't run scripts).
    const oldScript = target.querySelector("script[sp-form-id]");
    if (oldScript) {
      const s = document.createElement("script");
      s.async = true;
      s.src = SP_LOADER_SRC;
      s.setAttribute("sp-form-id", SP_FORM_ID);
      oldScript.replaceWith(s);
    }

    // If the loader was already injected once, re-trigger render
    if (window.__sp_loader_loaded && window.SP?.forms?.render) {
      try {
        window.SP.forms.render();
      } catch (e) {
        console.warn("SP.forms.render failed", e);
      }
    } else {
      window.__sp_loader_loaded = true;
    }

    // Fallback: if nothing renders in 4s show a manual link
    const timer = window.setTimeout(() => {
      if (target && target.querySelectorAll("form, iframe").length === 0) {
        setShowFallback(true);
      }
    }, 4000);

    return () => {
      window.clearTimeout(timer);
      if (target) target.innerHTML = "";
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

        <div
          ref={containerRef}
          className="min-h-[260px] rounded-lg border border-border bg-card p-4"
        />

        {showFallback && (
          <p className="mt-3 text-center font-body text-xs text-muted-foreground">
            O formulário demorou para carregar.{" "}
            <a
              href={`https://forms.sendpulse.com/${SP_FORM_ID}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              Abrir em nova janela
            </a>
            .
          </p>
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
