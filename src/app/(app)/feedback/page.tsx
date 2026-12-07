"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  Lightbulb,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button, Card, cx } from "@/components/ui";
import {
  phpApiConfigured,
  submitFeedback,
  type FeedbackInput,
} from "@/lib/php-api";

type Kind = FeedbackInput["kind"];

const KINDS: { id: Kind; label: string; blurb: string; icon: typeof Mail }[] = [
  { id: "idea", label: "Suggestion", blurb: "A feature or lesson that would help", icon: Lightbulb },
  { id: "bug", label: "Something broke", blurb: "A dead link, wrong score, or visual issue", icon: ShieldCheck },
  { id: "mentor", label: "Mentor note", blurb: "Context from a teacher or reviewer", icon: Sparkles },
  { id: "general", label: "Just a note", blurb: "Anything else you want to share", icon: MessageCircle },
];

const LOCAL_KEY = "edupath:feedback:v1";

function saveLocally(input: FeedbackInput): void {
  try {
    const existing = JSON.parse(
      window.localStorage.getItem(LOCAL_KEY) ?? "[]"
    ) as unknown;
    const list = Array.isArray(existing) ? existing : [];
    window.localStorage.setItem(
      LOCAL_KEY,
      JSON.stringify([
        { ...input, createdAt: new Date().toISOString() },
        ...list,
      ].slice(0, 30))
    );
  } catch {
    // Storage may be unavailable; the in-memory success state is enough.
  }
}

export default function FeedbackPage() {
  const pathname = usePathname();
  const configured = phpApiConfigured();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState<Kind>("idea");
  const [message, setMessage] = useState("");
  const [phase, setPhase] = useState<"idle" | "sending" | "sent" | "local" | "offline">("idle");
  const successRef = useRef<HTMLHeadingElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (phase === "sent" || phase === "local" || phase === "offline") {
      successRef.current?.focus();
    }
  }, [phase]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (message.trim().length < 5 || phase === "sending") return;
    setPhase("sending");
    const input: FeedbackInput = {
      name: name.trim(),
      email: email.trim(),
      kind,
      message: message.trim(),
      page: pathname,
    };
    try {
      if (!configured) {
        saveLocally(input);
        setPhase("local");
        return;
      }
      await submitFeedback(input);
      setPhase("sent");
    } catch {
      saveLocally(input);
      setPhase("offline");
    }
  }

  function reset() {
    setMessage("");
    setName("");
    setEmail("");
    setKind("idea");
    setPhase("idle");
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  }

  const success = phase === "sent" || phase === "local" || phase === "offline";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Tell us what would make this path better.
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">
          EduPath is an independent project, so honest feedback is genuinely useful. Note a confusing
          step, a wrong resource, or the thing that made the adaptive update click for
          you. Every note is read before the next revision.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-5 sm:p-7">
          {success ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[360px] flex-col items-center justify-center text-center"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-soft text-success">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h2
                ref={successRef}
                tabIndex={-1}
                className="mt-4 text-[18px] font-semibold outline-none"
              >
                {phase === "sent"
                  ? "Saved to the feedback inbox."
                  : phase === "offline"
                    ? "Saved on this device — inbox unreachable."
                    : "Saved on this device."}
              </h2>
              <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-foreground/60">
                {phase === "sent"
                  ? "The PHP sidecar stored your note. An admin can review it from the feedback inbox."
                  : phase === "offline"
                    ? "We couldn’t reach the PHP inbox just now, so the note is kept in this browser. It will not sync automatically — try again once the service is reachable."
                    : "The PHP service isn’t connected in this deployment, so the note is kept in this browser. Connect NEXT_PUBLIC_PHP_API_URL to use the shared inbox."}
              </p>
              <Button className="mt-5" variant="outline" onClick={reset}>
                Write another note
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground/60">
                  What kind of note?
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {KINDS.map((k) => {
                    const Icon = k.icon;
                    const active = kind === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => setKind(k.id)}
                        aria-pressed={active}
                        className={cx(
                          "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-colors",
                          active
                            ? "border-accent/50 bg-accent-soft/60 ring-1 ring-accent/20"
                            : "border-border bg-card hover:bg-muted/60"
                        )}
                      >
                        <Icon
                          className={cx(
                            "mt-0.5 h-4 w-4 flex-none",
                            active ? "text-accent" : "text-foreground/40"
                          )}
                        />
                        <span>
                          <span className="block text-[13px] font-semibold">{k.label}</span>
                          <span className="mt-0.5 block text-[11.5px] leading-snug text-foreground/60">
                            {k.blurb}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-semibold text-foreground/60">
                    Name <span className="font-normal text-foreground/60">(optional)</span>
                  </span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    maxLength={120}
                    placeholder="Your name"
                    className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-[13.5px] outline-none placeholder:text-foreground/60 focus:border-accent/60 focus:ring-2 focus:ring-accent/15"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-semibold text-foreground/60">
                    Email <span className="font-normal text-foreground/60">(optional)</span>
                  </span>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    autoComplete="email"
                    maxLength={160}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-[13.5px] outline-none placeholder:text-foreground/60 focus:border-accent/60 focus:ring-2 focus:ring-accent/15"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 flex items-baseline justify-between gap-3 text-[12px] font-semibold text-foreground/60">
                  <span>Your note</span>
                  <span id="message-count" className="font-normal tabular-nums">
                    {message.length.toLocaleString()}/3,000
                  </span>
                </span>
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={3000}
                  rows={6}
                  aria-describedby="message-count"
                  placeholder="What happened, what you expected, or what would help…"
                  className="w-full resize-y rounded-xl border border-border bg-card px-3.5 py-3 text-[13.5px] leading-relaxed outline-none placeholder:text-foreground/60 focus:border-accent/60 focus:ring-2 focus:ring-accent/15"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="flex items-center gap-1.5 text-[11.5px] text-foreground/60">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {configured
                    ? "Stored by the PHP feedback service."
                    : "PHP inbox offline — saved in this browser only."}
                </p>
                <Button
                  type="submit"
                  disabled={message.trim().length < 5 || phase === "sending"}
                  icon={
                    phase === "sending" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )
                  }
                >
                  {phase === "sending" ? "Saving…" : "Send note"}
                </Button>
              </div>
            </form>
          )}
        </Card>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <p className="text-[14px] font-semibold">What happens to this note</p>
            <ol className="mt-3 space-y-3">
              {[
                [
                  "1",
                  configured
                    ? "It lands in a small PHP inbox with the page you were on. If the inbox is unreachable, it stays in this browser."
                    : "The inbox is not connected in this build, so the note stays in this browser only.",
                ],
                ["2", "The next revision groups notes by pattern — confusion, broken links, or missing evidence."],
                ["3", "Nothing is shared with other learners or used to change your plan."],
              ].map(([n, text]) => (
                <li key={n} className="flex gap-2.5 text-[12.5px] leading-relaxed text-foreground/60">
                  <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-accent-soft text-[10px] font-bold text-accent">
                    {n}
                  </span>
                  {text}
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-5">
            <p className="text-[14px] font-semibold">Good notes sound like</p>
            <div className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-foreground/60">
              <p>“The Statistics checkpoint explanation for question 4 is clearer than the roadmap link.”</p>
              <p>“I missed the determine-weakness step until I read the diff twice.”</p>
              <p>“Could the roadmap hide skills I’ve already met instead of showing them crossed out?”</p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
