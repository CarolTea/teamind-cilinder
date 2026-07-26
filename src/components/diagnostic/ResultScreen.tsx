import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { isDualResult, programs, type ProgramData, type ProgramResult, type EntryResult } from "@/lib/diagnosticEngine";
import { trackEvent } from "@/lib/analytics";

function findProgramBySlug(slug?: string): ProgramData | undefined {
  if (!slug) return undefined;
  return Object.values(programs).find((p) => p.slug === slug);
}

function parsePriceValue(price: string): number {
  const cleaned = price.replace(/[^\d]/g, "");
  return parseInt(cleaned, 10) || 0;
}

// Extract just the "12x R$ X,YY" portion from "12x R$ X,YY ou à vista com desconto"
function extractMonthly(installments?: string): string | null {
  if (!installments) return null;
  const m = installments.match(/^(.+?)\s+ou\s+/i);
  return m ? m[1].trim() : installments;
}

interface ResultScreenProps {
  program?: ProgramResult;
  entryResult?: EntryResult;
  onRestart: () => void;
}

export default function ResultScreen({ program, entryResult, onRestart }: ResultScreenProps) {
  if (entryResult) {
    return <EntryResultView entry={entryResult} onRestart={onRestart} />;
  }
  if (program) {
    if (isDualResult(program)) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex min-h-screen flex-col items-center px-6 py-10"
        >
          <div className="w-full max-w-[680px]">
            {program.intro && (
              <p className="mb-6 text-center font-body text-[15px] leading-[1.7] text-muted-foreground">
                {program.intro}
              </p>
            )}
          </div>
          {program.programs.map((p) => (
            <ProgramResultView key={p.program} program={p} onRestart={onRestart} hideRestart />
          ))}
          <button
            onClick={onRestart}
            className="mt-4 w-full max-w-[680px] rounded-sm border border-border px-5 py-2.5 font-body text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-accent/40 hover:text-accent"
          >
            Refazer o diagnóstico
          </button>
        </motion.div>
      );
    }
    return <ProgramResultView program={program} onRestart={onRestart} />;
  }
  return null;
}

function ProgramResultView({ program: initialProgram, onRestart, hideRestart }: { program: ProgramData; onRestart: () => void; hideRestart?: boolean }) {
  const [program, setProgram] = useState<ProgramData>(initialProgram);
  return (
    <motion.div
      key={program.slug ?? program.program}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-screen flex-col items-center px-6 py-10"
    >
      <div className="w-full max-w-[680px]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-10 text-center"
        >
          <span className="mb-6 inline-block rounded-full border border-accent/40 px-4 py-1.5 font-body text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
            {program.badge}
          </span>
          <h1
            className="mb-4 font-display text-[clamp(30px,5vw,48px)] font-light leading-[1.15] text-foreground"
            dangerouslySetInnerHTML={{ __html: program.title.replace(/\n/g, "<br>") }}
          />
          <p className="mx-auto max-w-[540px] font-body text-[15px] leading-[1.7] text-muted-foreground">
            {program.desc}
          </p>
        </motion.div>

        {/* Program card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="relative mb-4 overflow-hidden border border-border bg-card p-8"
        >
          {/* Gradient top border */}
          <div className="absolute left-0 right-0 top-0 h-[3px] bg-gradient-to-r from-accent to-primary" />

          <h2 className="mb-1 font-display text-[26px] font-normal text-foreground">
            {program.program}
          </h2>
          {program.subtitle && (
            <p className="mb-2 font-display text-[15px] italic text-accent">
              {program.subtitle}
            </p>
          )}
          <p className="mb-5 font-body text-sm text-muted-foreground leading-snug">
            {program.tagline}
          </p>

          {/* Long description */}
          {program.longDescription && program.longDescription.length > 0 && (
            <div className="mb-6 flex flex-col gap-3">
              {program.longDescription.map((para, idx) => (
                <p key={idx} className="font-body text-[14px] leading-[1.65] text-foreground/80">
                  {para}
                </p>
              ))}
            </div>
          )}

          {/* For whom */}
          {program.forWhom && program.forWhom.length > 0 && (
            <div className="mb-6">
              <h4 className="mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Para quem é
              </h4>
              <ul className="flex flex-col gap-2">
                {program.forWhom.map((item) => (
                  <li key={item} className="flex gap-3 font-body text-[13px] leading-snug text-foreground/80">
                    <span className="mt-[3px] text-accent">◆</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* What's included — detailed list when longDescription exists */}
          {program.longDescription && program.longDescription.length > 0 ? (
            <div className="mb-6">
              <h4 className="mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                O que inclui
              </h4>
              <ul className="flex flex-col gap-2">
                {program.includes.map((item) => (
                  <li key={item} className="flex gap-3 font-body text-[13px] leading-snug text-foreground/80">
                    <span className="mt-[2px] font-semibold text-accent">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mb-6 flex flex-wrap gap-2">
              {program.includes.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-border bg-background px-3 py-[5px] font-body text-xs text-foreground/70"
                >
                  {item}
                </span>
              ))}
            </div>
          )}

          {/* How it works */}
          {program.howItWorks && (
            <div className="mb-6 rounded-sm border-l-2 border-accent/40 bg-accent/[0.04] px-4 py-3">
              <h4 className="mb-2 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                Como funciona o direcionamento
              </h4>
              <p className="font-body text-[13px] leading-[1.65] text-foreground/75">
                {program.howItWorks}
              </p>
            </div>
          )}

          {/* Price + CTAs */}
          <div className="mt-2">
            {(() => {
              const monthly = extractMonthly(program.installments);
              if (monthly) {
                return (
                  <>
                    <div className="mb-1 font-display text-[32px] font-normal text-foreground">
                      {monthly}
                    </div>
                    <div className="mb-4 font-body text-sm text-muted-foreground">
                      ou {program.price} à vista com desconto
                    </div>
                  </>
                );
              }
              return (
                <>
                  <div className="mb-1 font-display text-[32px] font-normal text-foreground">
                    {program.price}
                    {program.price !== "Consulte" && (
                      <span className="ml-2 font-body text-base font-light text-muted-foreground">à vista</span>
                    )}
                  </div>
                  <div className="mb-4" />
                </>
              );
            })()}
            {(() => {
              const showWhatsapp = parsePriceValue(program.price) >= 4000 || program.price === "Consulte";
              const ctaClass = "inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-foreground px-7 py-3.5 font-body text-[13px] font-medium uppercase tracking-[0.1em] text-background transition-all hover:-translate-y-px hover:bg-accent";
              const CtaEl = program.link ? (
                <a
                  href={program.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ctaClass}
                  onClick={() => trackEvent("cta_click", { step_id: "result", answer: program.program })}
                >
                  {program.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button className={ctaClass}>
                  {program.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              );
              if (showWhatsapp) {
                return (
                  <div className="flex flex-wrap gap-3 max-[480px]:flex-col">
                    {CtaEl}
                    <a
                      href="https://wa.me/5521981126981"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("cta_click", { step_id: "result", answer: `WhatsApp (${program.program})` })}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#25D366] px-7 py-3.5 font-body text-[13px] font-medium uppercase tracking-[0.1em] text-white transition-all hover:-translate-y-px hover:bg-[#1ebe5d]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Falar com a equipe
                    </a>
                  </div>
                );
              }
              return program.link ? (
                <a
                  href={program.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("cta_click", { step_id: "result", answer: program.program })}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-foreground px-7 py-3.5 font-body text-[13px] font-medium uppercase tracking-[0.1em] text-background transition-all hover:-translate-y-px hover:bg-accent"
                >
                  {program.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-foreground px-7 py-3.5 font-body text-[13px] font-medium uppercase tracking-[0.1em] text-background transition-all hover:-translate-y-px hover:bg-accent">
                  {program.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              );
            })()}
          </div>
        </motion.div>

        {/* Divider */}
        <div className="my-8 h-px bg-border" />

        {/* Secondary */}
        {program.secondary.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <h3 className="mb-1 font-body text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Você também pode começar por aqui
            </h3>
            <p className="mb-3 font-body text-[12px] italic text-muted-foreground/80">
              Clique em uma opção para ver os detalhes do programa.
            </p>
            <div className="flex flex-col gap-2">
              {program.secondary.map((item) => {
                const target = findProgramBySlug(item.slug);
                return (
                  <button
                    key={item.name}
                    type="button"
                    disabled={!target}
                    onClick={() => {
                      if (target) {
                        trackEvent("cta_click", { step_id: "result_secondary", answer: item.name });
                        setProgram(target);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className="group flex w-full cursor-pointer items-center justify-between rounded-sm border border-border bg-card px-4 py-3 text-left shadow-sm transition-all hover:-translate-y-px hover:border-accent hover:bg-accent/[0.06] hover:shadow-md disabled:cursor-default disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:border-border disabled:hover:bg-card disabled:hover:shadow-sm"
                  >
                    <span className="font-body text-sm font-medium text-foreground">{item.name}</span>
                    <span className="flex items-center gap-2 font-body text-[13px] text-accent">
                      {item.price}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Note */}
        {program.note && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-6 text-center font-body text-[13px] italic leading-relaxed text-muted-foreground"
          >
            {program.note}
          </motion.p>
        )}

        {!hideRestart && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            onClick={onRestart}
            className="mt-4 w-full rounded-sm border border-border px-5 py-2.5 font-body text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-accent/40 hover:text-accent"
          >
            Refazer o diagnóstico
          </motion.button>
        )}
      </div>

      {/* WhatsApp floating button */}
      <a
        href="https://wa.me/5521981126981"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110"
        aria-label="Fale conosco no WhatsApp"
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    </motion.div>
  );
}

function EntryResultView({ entry, onRestart }: { entry: EntryResult; onRestart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-screen flex-col items-center px-6 py-10"
    >
      <div className="w-full max-w-[680px]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-10 text-center"
        >
          <span className="mb-6 inline-block rounded-full border border-accent/40 px-4 py-1.5 font-body text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
            Seu primeiro passo
          </span>
          <h1 className="mb-4 font-display text-[clamp(30px,5vw,48px)] font-light leading-[1.15] text-foreground">
            {entry.title}
          </h1>
          <p className="mx-auto max-w-[540px] font-body text-[15px] leading-[1.7] text-muted-foreground">
            {entry.desc}
          </p>
        </motion.div>

        {/* Entry cards */}
        {entry.cards.map((card, i) => (
          <motion.div
            key={card.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.15 }}
            className="relative mb-3 overflow-hidden border border-border bg-card p-7 transition-colors hover:border-accent/40"
          >
            <div className="absolute left-0 right-0 top-0 h-[2px] bg-accent/40" />
            <h3 className="mb-1.5 font-display text-xl font-normal text-foreground">{card.name}</h3>
            <p className="mb-4 font-body text-[13px] leading-snug text-muted-foreground">{card.desc}</p>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col">
                {(() => {
                  const monthly = extractMonthly(card.installments);
                  if (monthly) {
                    return (
                      <>
                        <span className="font-display text-2xl text-accent">{monthly}</span>
                        <span className="font-body text-xs text-muted-foreground">
                          ou {card.price} à vista com desconto
                        </span>
                      </>
                    );
                  }
                  return <span className="font-display text-2xl text-accent">{card.price}</span>;
                })()}
              </div>
              {card.link ? (
                <a
                  href={card.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("cta_click", { step_id: "result", answer: card.name })}
                  className="rounded-sm border border-accent/40 px-4 py-2 font-body text-xs font-medium uppercase tracking-[0.1em] text-foreground transition-all hover:bg-foreground hover:text-background"
                >
                  {card.cta}
                </a>
              ) : (
                <button className="rounded-sm border border-accent/40 px-4 py-2 font-body text-xs font-medium uppercase tracking-[0.1em] text-foreground transition-all hover:bg-foreground hover:text-background">
                  {card.cta}
                </button>
              )}
            </div>
          </motion.div>
        ))}

        {/* Bridge note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="my-5 rounded-r border-l-2 border-primary/40 bg-primary/[0.06] px-[18px] py-3.5"
        >
          <p className="font-body text-[13px] italic leading-relaxed text-foreground/70">
            {entry.bridge}
          </p>
        </motion.div>

        <div className="my-8 h-px bg-border" />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="text-center font-body text-[13px] italic text-muted-foreground"
        >
          Quando você estiver pronta para o próximo nível, o programa completo estará esperando por você.
        </motion.p>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          onClick={onRestart}
          className="mt-4 w-full rounded-sm border border-border px-5 py-2.5 font-body text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-accent/40 hover:text-accent"
        >
          Refazer o diagnóstico
        </motion.button>
      </div>

      {/* WhatsApp floating button */}
      <a
        href="https://wa.me/5521981126981"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110"
        aria-label="Fale conosco no WhatsApp"
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    </motion.div>
  );
}
