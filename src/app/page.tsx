"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  User,
  GitFork,
  Map,
  BookOpen,
  ClipboardCheck,
  RefreshCw,
  Play,
} from "lucide-react";
import { Button, Logo, SectionLabel, ThemeToggle, useLiveInView } from "@/components/ui";
import { useJourney } from "@/lib/store";
import { AgentLoopFlow } from "@/components/agent-loop";
import { CheckpointStory } from "@/components/checkpoint-story";

const LOOP = [
  { label: "Profile", icon: User, blurb: "EduPath reads what you already know" },
  { label: "Skill Gap", icon: GitFork, blurb: "It compares you to your target role" },
  { label: "Plan", icon: Map, blurb: "It builds a personalized journey" },
  { label: "Learn", icon: BookOpen, blurb: "You work through the roadmap" },
  { label: "Assess", icon: ClipboardCheck, blurb: "Checkpoints measure your evidence" },
  { label: "Adapt", icon: RefreshCw, blurb: "Weaknesses change the path — explained" },
];

function LoopAnimation() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const live = useLiveInView(wrapRef);
  useEffect(() => {
    if (paused || !live) return;
    const t = setInterval(() => setActive((a) => (a + 1) % LOOP.length), 1800);
    return () => clearInterval(t);
  }, [paused, live]);
  const step = LOOP[active];
  return (
    <div ref={wrapRef} className="mx-auto max-w-4xl">
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {LOOP.map((item, i) => {
          const Icon = item.icon;
          const isActive = i === active;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => {
                setPaused(true);
                setActive(i);
              }}
              onMouseLeave={() => setPaused(false)}
              aria-label={`${item.label}: ${item.blurb}`}
              aria-pressed={isActive}
              className={
                "flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors sm:flex-col sm:items-start sm:gap-2 " +
                (isActive
                  ? "border-accent/45 bg-accent-soft"
                  : "border-border bg-card hover:bg-muted/60")
              }
            >
              <div className="flex w-full items-center justify-between gap-2">
                <Icon className={"h-4 w-4 " + (isActive ? "text-accent" : "text-foreground/45")} />
                <span className={"text-[11px] font-medium tabular-nums " + (isActive ? "text-accent" : "text-foreground/35")}>
                  0{i + 1}
                </span>
              </div>
              <span className={"text-[13px] font-semibold " + (isActive ? "text-foreground" : "text-foreground/70")}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 min-h-6" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={step.label}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-[13px] text-foreground/60"
          >
            <span className="font-medium text-foreground">{step.label}.</span> {step.blurb}.
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

function DemoLaunch() {
  const router = useRouter();
  const { loadDemo } = useJourney();
  return (
    <button
      type="button"
      className="inline-flex h-12 items-center gap-2 rounded-xl px-2 text-[15px] font-medium text-foreground/70 underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/40"
      onClick={() => {
        loadDemo();
        router.push("/dashboard");
      }}
    >
      <Play className="h-4 w-4" />
      Explore as demo learner “Alex”
    </button>
  );
}

export default function Home() {
  return (
    <div className="relative">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/92 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-7 text-[13px] text-foreground/60 md:flex" aria-label="Primary">
            <a href="#problem" className="transition-colors hover:text-foreground">The problem</a>
            <a href="#how" className="transition-colors hover:text-foreground">How it adapts</a>
            <a href="#agents" className="transition-colors hover:text-foreground">Agent system</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/onboarding" className="hidden sm:inline-flex">
              <Button size="md">Build my path</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-[1180px] px-5 pb-16 pt-14 sm:pb-20 sm:pt-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-10">
            <div className="max-w-2xl">
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="text-[13px] font-medium tracking-wide text-foreground/55"
              >
                Agentic AI Hackathon 2026
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.04 }}
                className="mt-5 max-w-[12ch] text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.035em] text-balance sm:text-[4.2rem]"
              >
                A learning path that changes when you do.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="mt-6 max-w-[38rem] text-[16px] leading-7 text-foreground/65 sm:text-[17px]"
              >
                EduPath AI reads what you already know, maps the gap to your target role, builds a
                roadmap, and revises that roadmap when checkpoint evidence shows you need a
                different next step.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.16 }}
                className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3"
              >
                <Link href="/onboarding">
                  <Button
                    size="lg"
                    className="group"
                    icon={<ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />}
                  >
                    Build my learning path
                  </Button>
                </Link>
                <DemoLaunch />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="rounded-2xl border border-border bg-card p-5 sm:p-6"
            >
              <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-border pb-4">
                <p className="text-[13px] font-medium text-foreground">How the system behaves</p>
                <p className="text-[12px] text-foreground/45">Six stages, one loop</p>
              </div>
              <LoopAnimation />
            </motion.div>
          </div>
        </section>

        <section id="problem" className="border-t border-border py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
            <div>
              <SectionLabel>The problem</SectionLabel>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-[2.5rem] sm:leading-[1.08]">
                Static courses assume everyone starts from the same place.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-foreground/62">
                Most learners know the role they want, but not the gap between their current skills
                and that role, the right order to close it, or what should change when they get stuck.
              </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
              {[
                {
                  title: "Same roadmap for everyone",
                  body: "A fixed course list ignores prior knowledge, projects, and the role a learner actually wants.",
                },
                {
                  title: "No response to evidence",
                  body: "When a checkpoint goes badly, most platforms keep moving instead of changing the plan.",
                },
                {
                  title: "No visible reasoning",
                  body: "Learners are told what to do next, but not why the path changed or what signal caused it.",
                },
              ].map((item, i) => (
                <div key={item.title} className="bg-card p-6">
                  <p className="text-[12px] font-medium tabular-nums text-foreground/35">0{i + 1}</p>
                  <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-foreground">{item.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-foreground/60">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="border-t border-border bg-muted/30 py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-5">
            <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
              <div>
                <SectionLabel>How it adapts</SectionLabel>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-[2.5rem] sm:leading-[1.08]">
                  A checkpoint can change the plan.
                </h2>
                <p className="mt-4 text-[15px] leading-7 text-foreground/62">
                  The useful moment is not the score by itself. It is what the system does next:
                  detect weak concepts, revise the roadmap, and show the learner the evidence behind
                  that decision.
                </p>
              </div>
              <CheckpointStory />
            </div>
          </div>
        </section>

        <section id="agents" className="border-t border-border py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-5">
            <div className="max-w-2xl">
              <SectionLabel>Agent system</SectionLabel>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-[2.5rem] sm:leading-[1.08]">
                Specialized agents, one visible loop.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-foreground/62">
                EduPath is built as an orchestration flow. Agents observe learner state, reason over
                gaps, act on the roadmap, evaluate evidence, and explain the change.
              </p>
            </div>
            <div className="mt-10">
              <AgentLoopFlow />
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-8">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium text-foreground">See it with a real learner state.</p>
                <p className="mt-1 text-[13px] text-foreground/55">Start from onboarding, or load the demo learner to inspect the adapted roadmap.</p>
              </div>
              <Link href="/onboarding">
                <Button size="lg" className="group" icon={<ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />}>
                  Build my learning path
                </Button>
              </Link>
              <DemoLaunch />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Logo size="sm" />
            <p className="max-w-xl text-[13px] leading-6 text-foreground/55">
              EduPath AI turns learner evidence into an explained, adaptive roadmap.
            </p>
          </div>
          <p className="text-[12px] text-foreground/45">Built for Agentic AI Hackathon 2026</p>
        </div>
      </footer>
    </div>
  );
}