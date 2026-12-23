import { useState, FormEvent } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface LeadCaptureProps {
  onSubmit: (name: string, email: string, whatsapp: string) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
}

export default function LeadCapture({ onSubmit, isLoading, errorMessage }: LeadCaptureProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (!name.trim() || !email.trim()) return;
    onSubmit(name.trim(), email.trim(), phone.trim());
  };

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
          Cruzamos suas respostas e seu momento profissional com mais de 13 anos de experiência da Tea Mind atendendo clientes e alunos. O resultado é um diagnóstico de inteligência de mercado para orientar seu próximo passo no chá.
        </p>

        <p className="mb-4 text-center font-body text-sm text-muted-foreground">Por favor, preencha os dados abaixo para visualizar seu resultado.</p>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-border bg-card p-6 space-y-4"
        >
          <div>
            <label className="mb-1 block font-body text-sm font-semibold text-foreground">
              Nome <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-body text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-sm font-semibold text-foreground">
              Email <span className="text-destructive">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nomedeusuario@gmail.com"
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-body text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-sm font-semibold text-foreground">
              Telefone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(11) 91234-5678"
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-body text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            size="lg"
            className="w-full rounded-xl py-6 font-body text-base font-semibold"
          >
            {isLoading ? "Enviando..." : "VER MEU RESULTADO"}
          </Button>

          {errorMessage && (
            <p className="text-center font-body text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          )}
        </form>

        <p className="mt-6 text-center font-body text-xs text-muted-foreground">
          Seus dados são tratados com total privacidade.
        </p>
      </motion.div>
    </motion.div>
  );
}
