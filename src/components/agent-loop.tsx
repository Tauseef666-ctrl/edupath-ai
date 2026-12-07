"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BrainCircuit,
  ClipboardCheck,
  Eye,
  MessageSquareText,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { cx, useLiveInView } from "@/components/ui";

const LOOP = [
  {
    title: "Observe",
    icon: Eye,
    text: "Reads learner state: skills, projects, certifications, and assessment evidence.",
  },
  {
    title: "Reason",
    icon: BrainCircuit,
    text: "Compares current level against the target role and finds the real gaps.",
  },
  {
    title: "Act",
    icon: Wrench,
    text: "Builds or revises the roadmap with concrete tasks and resources.",
  },
  {
    title: "Evaluate",
    icon: ClipboardCheck,
    text: "Checks new evidence by score and weak concepts, not just completion.",
  },
  {
    title: "Adapt",
    icon: RefreshCw,
    text: "Changes future steps when the evidence says the learner needs support.",
  },
  {
    title: "Explain",
    icon: MessageSquareText,
    text: "Shows why the plan changed and which signal triggered it.",
  },
];

const CYCLE_MS = 1800;

export function AgentLoopFlow() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const liveRef = useRef<HTMLDivElement>(null);
  const live = useLiveInView(liveRef);

  useEffect(() => {
    if (!live || paused) return;
    const t = setInterval(() => {
      setActive((a) => (a + 1) % LOOP.length);
    }, CYCLE_MS);
    return () => clearInterval(t);
  }, [live, paused]);

  const step = LOOP[active];
  const Icon = step.icon;

  return (
    <div
      ref={liveRef}
      className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-[340px_minmax(0,1fr)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="bg-card p-6 sm:p-7">
        <p className="text-[12px] font-medium tabular-nums text-foreground/40">0{active + 1} / 06</p>
        <div className="mt-6 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Icon className="h-5 w-5" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-5"
          >
            <h3 className="text-xl font-semibold tracking-tight text-foreground">{step.title}</h3>
            <p className="mt-3 max-w-[28ch] text-[14px] leading-7 text-foreground/62">{step.text}</p>
          </motion.div>
        </AnimatePresence>
        <p className="mt-8 text-[12px] leading-5 text-foreground/42">
          Explain feeds the next observation, so the roadmap stays grounded in learner evidence.
        </p>
      </div>

      <div className="bg-background p-3 sm:p-4">
        <div className="grid gap-2 sm:grid-cols-2">
          {LOOP.map((item, i) => {
            const ItemIcon = item.icon;
            const isActive = i === active;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={isActive}
                aria-label={`${item.title}: ${item.text}`}
                className={cx(
                  "flex items-start gap-3 rounded-xl border px-4 py-4 text-left transition-colors",
                  isActive ? "border-accent/35 bg-accent-soft/60" : "border-transparent bg-card hover:border-border hover:bg-muted/40"
                )}
              >
                <span
                  className={cx(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    isActive ? "bg-accent text-on-accent" : "bg-muted text-foreground/55"
                  )}
                >
                  <ItemIcon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <span className={cx("text-[13px] font-semibold", isActive ? "text-foreground" : "text-foreground/78")}>
                      {item.title}
                    </span>
                    <span className="text-[11px] tabular-nums text-foreground/35">0{i + 1}</span>
                  </span>
                  <span className="mt-1 block text-[12px] leading-5 text-foreground/52">{item.text}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}