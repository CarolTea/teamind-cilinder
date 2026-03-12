import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Leaf } from "lucide-react";

interface WelcomeScreenProps {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-screen flex-col items-center justify-center px-6 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="max-w-lg"
      >
        <div className="mb-8 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Leaf className="h-8 w-8 text-primary" />
          </div>
        </div>

        <h1 className="mb-4 font-display text-4xl font-semibold tracking-tight text-foreground md:text-5xl lg:text-6xl">
          Descubra seu próximo passo no mercado de chá
        </h1>

        <p className="mb-10 font-body text-lg leading-relaxed text-muted-foreground md:text-xl">
          Um diagnóstico rápido e personalizado para te ajudar a encontrar o caminho mais coerente para sua trajetória.
        </p>

        <Button
          onClick={onStart}
          size="lg"
          className="rounded-full px-10 py-6 font-body text-base font-medium tracking-wide"
        >
          Começar meu diagnóstico
        </Button>

        <p className="mt-8 font-body text-xs tracking-widest uppercase text-muted-foreground">
          Tea Mind Business Hub
        </p>
      </motion.div>
    </motion.div>
  );
}
