"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cx, useLiveInView } from "@/components/ui";

const BEFORE = ["Statistics", "Machine Learning", "Model Evaluation", "Project"];

type PathNode = { label: string; inserted?: boolean };

const AFTER: PathNode[] = [
  { label: "Statistics" },
  { label: "Probability reinforcement", inserted: true },
  { label: "Distributions", inserted: true },
  { label: "Statistics re-assessment", inserted: true },
  { label: "Machine Learning" },
];

function PathList({ items }: { items: PathNode[] }) {
  return (
    <ol className="space-y-2">
      {items.map((n, i) => (
        <li key={n.label} className="flex items-start gap-3">
          <span className="mt-2 flex w-4 shrink-0 justify-center" aria-hidden>
            <span className={cx("h-1.5 w-1.5 rounded-full", n.inserted ? "bg-accent" : "bg-foreground/25")} />
          </span>
          <div className="min-w-0 flex-1">
            <motion.p
              initial={n.inserted ? { opacity: 0, x: 6 } : false}
              animate={n.inserted ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 0.22, delay: i * 0.08 }}
              className={cx(
                "text-[13px] leading-6",
                n.inserted ? "font-medium text-foreground" : "text-foreground/72"
              )}
            >
              {n.label}
              {n.inserted ? <span className="ml-2 text-[11px] font-medium text-accent">added</span> : null}
            </motion.p>
            {i < items.length - 1 ? <div className="ml-[2px] mt-2 h-3 w-px bg-border" aria-hidden /> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CheckpointStory() {
  const [adapted, setAdapted] = useState(false);
  const liveRef = useRef<HTMLDivElement>(null);
  const live = useLiveInView(liveRef, 40);

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setAdapted((a) => !a), 4600);
    return () => clearInterval(t);
  }, [live]);

  return (
    <div ref={liveRef} className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid gap-px bg-border lg:grid-cols-[minmax(0,1fr)_280px_minmax(0,1fr)]">
        <div className="bg-card p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-[12px] font-medium text-foreground/55">
              {adapted ? "After adaptation" : "Current roadmap"}
            </p>
            <span className="text-[11px] tabular-nums text-foreground/40">v{adapted ? 2 : 1}</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={adapted ? "adapted" : "before"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {adapted ? (
                <PathList items={AFTER} />
              ) : (
                <PathList items={BEFORE.map((label) => ({ label }))} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-col justify-center bg-muted/35 p-6">
          <p className="text-[12px] font-medium text-foreground/55">Checkpoint evidence</p>
          <p className="mt-4 text-[15px] font-semibold tracking-tight text-foreground">Statistics checkpoint</p>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-danger">48%</span>
            <span className="text-[13px] text-foreground/45">score</span>
          </div>
          <div className="mt-5 space-y-2 border-t border-border pt-4">
            <p className="text-[12px] text-foreground/55">Weak concepts</p>
            <p className="text-[13px] font-medium text-foreground">Probability, distributions</p>
            <p className="text-[12px] leading-5 text-foreground/50">
              Below the mastery threshold. The next step should reinforce foundations before ML.
            </p>
          </div>
        </div>

        <div className="bg-accent-soft/35 p-6">
          <p className="text-[12px] font-medium text-accent">What EduPath does</p>
          <AnimatePresence mode="wait">
            <motion.div
              key={adapted ? "after" : "preview"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-5"
            >
              {adapted ? (
                <div className="space-y-4">
                  <p className="text-[14px] leading-7 text-foreground/72">
                    The Evaluation Agent flags the weak concepts. The Planning Agent inserts
                    reinforcement and a re-assessment before the learner moves to Machine Learning.
                  </p>
                  <div className="rounded-xl border border-accent/20 bg-background/70 px-4 py-3">
                    <p className="text-[12px] font-medium text-foreground">Reason shown to learner</p>
                    <p className="mt-1 text-[12px] leading-5 text-foreground/58">
                      “Probability and distributions scored below threshold, so the roadmap adds
                      practice before advancing.”
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[14px] leading-7 text-foreground/72">
                    When evidence is weak, EduPath does not just record a low score. It proposes a
                    new next step and explains the reason.
                  </p>
                  <div className="rounded-xl border border-border bg-background/70 px-4 py-3">
                    <p className="text-[12px] font-medium text-foreground">Waiting for evaluation</p>
                    <p className="mt-1 text-[12px] leading-5 text-foreground/55">
                      The adapted roadmap will appear here.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}