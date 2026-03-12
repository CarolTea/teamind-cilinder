import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { z } from "zod";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Por favor, informe seu nome").max(100),
  email: z.string().trim().email("Informe um email válido").max(255),
  whatsapp: z.string().trim().min(10, "Informe um WhatsApp válido").max(20),
});

interface LeadCaptureProps {
  onSubmit: (name: string, email: string, whatsapp: string) => void;
  isLoading?: boolean;
}

export default function LeadCapture({ onSubmit, isLoading }: LeadCaptureProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; whatsapp?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = leadSchema.safeParse({ name, email, whatsapp });
    if (!result.success) {
      const fieldErrors: { name?: string; email?: string; whatsapp?: string } = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as "name" | "email" | "whatsapp";
        fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    onSubmit(result.data.name, result.data.email, result.data.whatsapp);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-screen flex-col items-center justify-center px-6"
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
          Informe seus dados para receber seu diagnóstico completo e personalizado.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              placeholder="Seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 rounded-xl font-body"
              maxLength={100}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-destructive">{errors.name}</p>
            )}
          </div>
          <div>
            <Input
              type="email"
              placeholder="Seu melhor email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 rounded-xl font-body"
              maxLength={255}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-destructive">{errors.email}</p>
            )}
          </div>
          <div>
            <Input
              type="tel"
              placeholder="Seu WhatsApp (com DDD)"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value.replace(/[^0-9+\-() ]/g, ""))}
              className="h-12 rounded-xl font-body"
              maxLength={20}
            />
            {errors.whatsapp && (
              <p className="mt-1 text-sm text-destructive">{errors.whatsapp}</p>
            )}
          </div>
          <Button
            type="submit"
            disabled={isLoading}
            size="lg"
            className="w-full rounded-xl py-6 font-body text-base font-medium"
          >
            {isLoading ? "Processando..." : "Ver meu diagnóstico"}
          </Button>
        </form>

        <p className="mt-6 text-center font-body text-xs text-muted-foreground">
          Seus dados são tratados com total privacidade.
        </p>
      </motion.div>
    </motion.div>
  );
}
