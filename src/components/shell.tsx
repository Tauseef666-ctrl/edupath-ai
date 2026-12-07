"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  User,
  GitFork,
  Map,
  ClipboardCheck,
  TrendingUp,
  Library,
  MessageCircle,
  MessagesSquare,
  Menu,
  X,
} from "lucide-react";
import { Logo, ThemeToggle } from "@/components/ui";
import { useJourney } from "@/lib/store";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/gaps", label: "Skill Gaps", icon: GitFork },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/assessment", label: "Assessment", icon: ClipboardCheck },
  { href: "/progress", label: "Progress", icon: TrendingUp },
  { href: "/resources", label: "Resources", icon: Library },
];

const DEMO_STEPS = [
  { href: "/profile", label: "Profile" },
  { href: "/gaps", label: "Gaps" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/assessment", label: "Assess" },
  { href: "/roadmap#change", label: "Adapt" },
  { href: "/ask", label: "Ask" },
];

function DemoStepper() {
  const pathname = usePathname();
  const { state } = useJourney();
  if (!state.demoMode) return null;
  const done = [
    Boolean(state.profile),
    state.gapAnalysisDone,
    Boolean(state.plan),
    state.assessmentResults.length > 0,
    state.planChanges.length > 0 || Boolean(state.plan?.pendingChange),
    true,
  ];
  return (
    <nav aria-label="Demo journey" className="border-b border-border bg-muted/30 print:hidden">
      <div className="mx-auto flex max-w-[1400px] items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
        <span className="mr-2 flex-none text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40">
          Demo
        </span>
        {DEMO_STEPS.map((step, i) => {
          const active = pathname === step.href.split("#")[0];
          const completed = done[i];
          return (
            <Link
              key={step.label}
              href={step.href}
              aria-current={active ? "step" : undefined}
              className={clsx(
                "flex flex-none items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                active
                  ? "bg-accent-soft text-accent"
                  : completed
                    ? "text-foreground/70 hover:bg-muted"
                    : "text-foreground/40 hover:bg-muted"
              )}
            >
              <span
                className={clsx(
                  "flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold",
                  completed ? "bg-emerald-500 text-white" : "bg-border text-foreground/50"
                )}
              >
                {completed ? "✓" : i + 1}
              </span>
              {step.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function NavLinks({
  group,
  pathname,
  pending,
  onClick,
}: {
  group: "desktop" | "mobile";
  pathname: string;
  pending: boolean | undefined;
  onClick: () => void;
}) {
  return (
    <>
      {NAV.map((item, i) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        const link = (
          <Link
            href={item.href}
            onClick={onClick}
            className={
              clsx(
                "relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors",
                active
                  ? "text-accent"
                  : "text-foreground/55 hover:bg-muted hover:text-foreground"
              ) + (group === "mobile" ? " w-full" : "")
            }
            aria-current={active ? "page" : undefined}
          >
            {active ? (
              <motion.span
                layoutId={group === "desktop" ? "nav-pill" : "nav-pill-mobile"}
                className="absolute inset-0 rounded-xl bg-accent-soft"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                aria-hidden
              />
            ) : null}
            <span className="relative z-10 flex items-center gap-3">
              <Icon className="h-[18px] w-[18px]" />
              {item.label}
              {item.href === "/roadmap" && pending ? (
                <span className="ml-auto h-2 w-2 rounded-full bg-amber-400 ring-2 ring-amber-400/25" />
              ) : null}
            </span>
          </Link>
        );
        return group === "mobile" ? (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24, delay: 0.05 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
            key={item.href}
          >
            {link}
          </motion.div>
        ) : (
          <span key={item.href}>{link}</span>
        );
      })}
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { state } = useJourney();

  const pending = state.plan?.pendingChange;

  return (
    <div className="min-h-screen print:bg-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-accent"
      >
        Skip to content
      </a>
      {pending ? (
        <div className="sticky top-0 z-40 border-b border-amber-500/25 bg-amber-500/10 px-4 py-2 text-center backdrop-blur print:hidden">
          <Link
            href="/roadmap"
            className="text-[13px] font-medium text-amber-700 dark:text-amber-300 hover:underline"
          >
            Your roadmap has an update waiting for review — view & decide →
          </Link>
        </div>
      ) : null}

      <header className="sticky top-0 z-30 glass print:hidden">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card lg:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
            <Logo />
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            <NavLinks group="desktop" pathname={pathname} pending={Boolean(pending)} onClick={() => setOpen(false)} />
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/ask"
              className="group hidden items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-[13px] font-medium hover:bg-muted sm:inline-flex"
            >
              <MessagesSquare className="h-4 w-4 text-accent transition-transform duration-200 group-hover:-rotate-6" />
              Ask EduPath
            </Link>
            <Link
              href="/feedback"
              aria-label="Send feedback"
              title="Send feedback"
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground/55 hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              <MessageCircle className="h-4 w-4" />
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <AnimatePresence>
          {open ? (
            <motion.nav
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="border-t border-border px-4 py-3 lg:hidden"
            >
              <div className="flex flex-col gap-1">
                <NavLinks group="mobile" pathname={pathname} pending={Boolean(pending)} onClick={() => setOpen(false)} />
              </div>
              <Link
                href="/ask"
                onClick={() => setOpen(false)}
                className="mt-2 flex w-full items-center gap-3 rounded-xl bg-accent-soft px-3 py-2 text-[13.5px] font-medium text-accent"
              >
                <MessagesSquare className="h-[18px] w-[18px]" />
                Ask EduPath
              </Link>
              <Link
                href="/feedback"
                onClick={() => setOpen(false)}
                className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium text-foreground/55 hover:bg-muted hover:text-foreground"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
                Send feedback
              </Link>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>

      <DemoStepper />

      <main id="main-content" className="mx-auto w-full max-w-[1400px] px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">
        {children}
      </main>
    </div>
  );
}