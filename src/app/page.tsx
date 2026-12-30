"use client";

import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useLightTheme } from "@/hooks/use-light-theme";
import {
  MagnifyingGlassIcon,
  BookOpenIcon,
  UsersThreeIcon,
  ChartLineUpIcon,
  CheckCircleIcon,
  GithubLogoIcon,
  LightningIcon,
  DatabaseIcon,
  BrainIcon,
  ShieldIcon,
  FileIcon,
  FolderIcon,
  ClockIcon,
  QuestionMarkIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/* ─── data ─────────────────────────────────────────────────────────── */

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "https://github.com/imgeekk/Conflux", label: "GitHub", external: true },
];

const PROBLEMS = [
  {
    title: "Knowledge lives in the wrong places",
    body: "Docs in Google Drive nobody can find. Answers in Slack threads that scroll away. Decisions in one person\u2019s head who just quit.",
  },
  {
    title: "Search returns documents, not answers",
    body: "You search \u201Cpayment retry logic\u201D and get eight documents to read. You wanted a two-sentence answer. You have a bug to fix.",
  },
  {
    title: "Nobody knows who knows what",
    body: "The new engineer asks the wrong person. The senior engineer gets interrupted for the fourteenth time this week. Same question, answered from scratch, again.",
  },
];

const STEPS = [
  {
    title: "Write your team\u2019s knowledge",
    body: "Create spaces for Engineering, Product, Operations, or whatever your team needs. Write documents in a clean editor. Tag them by topic.",
  },
  {
    title: "Ask anything",
    body: "Search with a question, not keywords. Conflux embeds your query, finds the most relevant content using vector similarity search, and synthesises a grounded answer from your own documents.",
  },
  {
    title: "Verify and improve",
    body: "Post questions your team asks repeatedly. The AI drafts answers. Teammates verify them. Verified answers enter the search index, so the knowledge base gets smarter every time someone contributes.",
  },
  {
    title: "Discover your experts",
    body: "Conflux scores every contribution silently. Who wrote the most about payments? Who\u2019s answered the most auth questions? The right person surfaces automatically when the AI isn\u2019t confident enough.",
  },
];

const TECH_CARDS = [
  {
    icon: DatabaseIcon,
    title: "pgvector semantic search",
    body: "Every document is chunked and embedded into PostgreSQL with pgvector. Cosine similarity retrieval, with no separate vector database needed.",
  },
  {
    icon: BrainIcon,
    title: "Grounded RAG pipeline",
    body: "Retrieved chunks are passed to Gemini with a strict grounded-answer prompt. The AI only answers from your documents. No hallucination.",
  },
  {
    icon: ChartLineUpIcon,
    title: "Self-building knowledge graph",
    body: "Expert scores accumulate from writing, answering, and peer acceptance. The expertise map builds itself from behaviour, so nobody fills in a profile.",
  },
  {
    icon: CheckCircleIcon,
    title: "Human-in-the-loop verification",
    body: "AI drafts answers. Humans verify them. Accepted answers re-enter the search index as a new embedded source, improving retrieval over time.",
  },
  {
    icon: ShieldIcon,
    title: "Workspace isolation",
    body: "Every team\u2019s data is fully isolated by workspace. Row-level access control enforced at the API layer on every query.",
  },
  {
    icon: GithubLogoIcon,
    title: "Open source",
    body: "Every line of code is on GitHub. No black boxes. Read it, fork it, deploy it yourself.",
  },
];

const USE_CASES = [
  {
    icon: LightningIcon,
    title: "Engineering teams",
    body: "Stop answering the same questions about the codebase. Runbooks, architecture decisions, and deployment guides, searchable and AI-answerable in seconds.",
  },
  {
    icon: BookOpenIcon,
    title: "Product teams",
    body: "Keep specs, decisions, and research findable. When someone asks \u201Cwhy did we build it this way\u201D, the answer is one search away, not buried in a two-year-old Notion page.",
  },
  {
    icon: UsersThreeIcon,
    title: "Onboarding new teammates",
    body: "New hire asks a question on day one. Conflux answers it from your team\u2019s own docs. They\u2019re productive faster. Your senior engineers stay in flow.",
  },
];

const MOCK_DOCS = [
  { title: "Billing retry runbook", author: "Maya", date: "Aug 18" },
  { title: "Launch checklist", author: "Rohan", date: "Aug 16" },
  { title: "Auth architecture notes", author: "Anika", date: "Aug 12" },
];

const MOCK_QUESTIONS = [
  { title: "How do retries work after a failed charge?", meta: "Payments, 2 answers" },
  { title: "Who owns invite permissions?", meta: "Platform, 1 answer" },
  { title: "Where is the release checklist?", meta: "Product, 3 answers" },
];

/* ─── components ───────────────────────────────────────────────────── */

function ScrollAwareHeader({
  scrollContainer,
}: {
  scrollContainer: React.RefObject<HTMLDivElement | null>;
}) {
  const { scrollY } = useScroll({ container: scrollContainer });
  const top = useTransform(scrollY, [0, 100], ["0px", "12px"]);

  return (
    <motion.header
      style={{ top }}
      className="sticky z-50 mx-auto max-w-6xl border-x border-b border-border/60 bg-background/85 backdrop-blur-xl"
    >
      <div className="flex h-14 items-center justify-between gap-3 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Conflux Logo"
            className="size-6 border border-border bg-background p-0.5"
          />
          <span className="text-sm font-medium">
            Conflux
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-6 text-[11px] font-normal text-muted-foreground md:flex">
          {NAV_LINKS.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden sm:inline-flex"
          >
            <Link href="/login">Log in</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/login">Get started free</Link>
          </Button>
        </div>
      </div>
    </motion.header>
  );
}

/* ─── page ─────────────────────────────────────────────────────────── */

export default function LandingPage() {
  useLightTheme();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={scrollContainerRef} className="h-full overflow-y-auto bg-chart-1/5">
      <ScrollAwareHeader scrollContainer={scrollContainerRef} />

      <main>
        <section
          id="hero"
          className="relative mx-auto max-w-380 overflow-hidden bg-[url('/hero.png')] bg-center bg-cover py-24 md:py-40"
        >
          <div className="relative mx-auto max-w-4xl px-6 text-center">
            <Reveal delay={80}>
              <h1 className="text-balance text-4xl font-medium leading-[1.08] text-background md:text-6xl lg:text-7xl">
                Your team&rsquo;s knowledge,
                <br />
                finally findable.
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mx-auto mt-6 max-w-xl text-pretty text-sm leading-relaxed text-muted md:text-base">
                Conflux combines a document editor, AI-powered search, and
                automatic expert discovery, so your team stops losing
                knowledge in Slack threads and stale Notion pages.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button size="lg" asChild>
                  <Link href="/login">Start for free</Link>
                </Button>
                <Button variant="secondary" size="lg" asChild>
                  <Link
                    href="https://github.com/imgeekk/Conflux"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <GithubLogoIcon className="size-3.5" />
                    View on GitHub
                  </Link>
                </Button>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <p className="mt-5 text-[11px] text-muted/80">
                Free to use, open source, no credit card required
              </p>
            </Reveal>
          </div>
        </section>

        <section id="problem" className="py-24 md:py-32">
          <div className="mx-auto max-w-4xl px-6">
            <Reveal delay={60}>
              <h2 className="text-balance text-3xl font-medium leading-tight md:text-4xl">
                Every team has a knowledge problem.
                <br className="hidden md:block" />
                Nobody has solved it.
              </h2>
            </Reveal>

            <div className="mt-10 border-t border-border">
              {PROBLEMS.map((problem, index) => (
                <Reveal key={problem.title} delay={100 + index * 80}>
                  <div className="flex items-start gap-4 border-b border-border py-6">
                    <div className="flex size-9 shrink-0 items-center justify-center border border-border bg-muted/40">
                      {index === 0 ? (
                        <FileIcon className="size-4 text-muted-foreground" />
                      ) : index === 1 ? (
                        <MagnifyingGlassIcon className="size-4 text-muted-foreground" />
                      ) : (
                        <UsersThreeIcon className="size-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-medium">
                        {problem.title}
                      </h3>
                      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {problem.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section
          id="features"
          className="border-t border-border/60 py-24 md:py-32"
        >
          <div className="mx-auto max-w-5xl px-6">
            <Reveal delay={60}>
              <h2 className="text-balance text-3xl font-medium leading-tight md:text-4xl">
                Three things no single tool does together.
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {/* Mockup 1: SearchSheet */}
              <Reveal delay={100}>
                <div className="flex h-full flex-col border border-border bg-card">
                  <div className="border-b border-border p-4">
                    <h3 className="text-sm font-medium">Search</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ask a question, get an answer.
                    </p>
                  </div>
                  <div className="flex gap-2 border-b border-border px-4 py-3">
                    <div className="flex h-8 flex-1 items-center border border-chart-2/70 bg-background px-3">
                      <span className="truncate text-xs text-foreground">
                        How does payment retry work?
                      </span>
                    </div>
                    <Button size="sm" className="h-8 px-3 text-xs">
                      Send
                    </Button>
                  </div>
                  <div className="flex-1 space-y-3 overflow-hidden p-4">
                    <div className="flex items-start gap-2 border border-border bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground">
                      <WarningIcon className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                      <span>
                        The AI isn&rsquo;t fully confident about this answer.
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-foreground">
                      Failed charges retry twice over 48 hours. The billing
                      worker records each attempt, then posts the final status
                      into the customer workspace.
                    </p>

                    <div className="flex items-center gap-2 border border-border p-2.5">
                      <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-[10px] font-normal text-chart-2">
                        A
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-normal">
                          Consider asking Anika Menon
                        </p>
                        <p className="truncate text-[10px] text-muted-foreground">
                          Top expert on Payments, 184 pts
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="mb-1.5 text-[11px] font-normal text-muted-foreground">
                        Sources
                      </p>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <FileIcon className="size-3 shrink-0" />
                          <span className="truncate">Billing retry runbook</span>
                          <span className="ml-auto shrink-0 text-[10px]">
                            Maya
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <QuestionMarkIcon className="size-3 shrink-0" />
                          <span className="truncate">Failed charge handling</span>
                          <span className="ml-auto shrink-0 text-[10px]">
                            Anika
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Mockup 2: Q&A page */}
              <Reveal delay={180}>
                <div className="flex h-full flex-col border border-border bg-card">
                  <div className="border-b border-border p-4">
                    <h3 className="text-sm font-medium">Q&amp;A</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ask, verify, improve.
                    </p>
                  </div>
                  <div className="flex-1 space-y-4 overflow-hidden p-4">
                    <div>
                      <p className="text-xs font-normal text-foreground">
                        How does payment retry work?
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        Asked by Marcus, 2 hours ago
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block size-2 rounded-full bg-chart-2" />
                        <span className="text-[10px] text-muted-foreground">
                          AI-generated draft
                        </span>
                      </div>
                      <div className="flex items-start gap-2 border border-border bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground">
                        <WarningIcon className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                        <span>
                          The AI isn&rsquo;t fully confident about this answer.
                        </span>
                      </div>
                      <div className="flex items-center gap-2 border border-border p-2.5">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-[10px] font-normal text-chart-2">
                          A
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-normal">
                            Consider asking Anika Menon
                          </p>
                          <p className="truncate text-[10px] text-muted-foreground">
                            Top expert on Payments, 184 pts
                          </p>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-foreground">
                        Failed charges retry twice over 48 hours. The billing
                        worker records each attempt, then posts the final status.
                      </p>
                    </div>

                    <div className="border-t border-border pt-3">
                      <div className="flex items-center gap-1.5">
                        <CheckCircleIcon className="size-3 text-chart-2" />
                        <span className="text-[10px] font-normal text-chart-2">
                          Accepted answer
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                        The retry runs on a 24h cycle. First attempt at T+24h,
                        second at T+48h. After both fail, the charge is marked
                        &ldquo;final&rdquo; and the customer gets a
                        notification.
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        Answered by Anika, verified by Marcus
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Mockup 3: ExpertPanel */}
              <Reveal delay={260}>
                <div className="flex h-full flex-col border border-border bg-card">
                  <div className="border-b border-border p-4">
                    <h3 className="text-sm font-medium">
                      Expert discovery
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Know who knows what.
                    </p>
                  </div>
                  <div className="flex-1 overflow-hidden p-4">
                    <p className="mb-3 text-[11px] font-normal text-muted-foreground">
                      Top experts
                    </p>
                    <div className="space-y-3">
                      {[
                        {
                          initials: "AM",
                          name: "Anika Menon",
                          tag: "Payments",
                          pts: 184,
                        },
                        {
                          initials: "PR",
                          name: "Priya Rajan",
                          tag: "Integrations",
                          pts: 142,
                        },
                        {
                          initials: "JL",
                          name: "James Lee",
                          tag: "Auth",
                          pts: 97,
                        },
                        {
                          initials: "SK",
                          name: "Sarah Kim",
                          tag: "Deployment",
                          pts: 83,
                        },
                        {
                          initials: "MC",
                          name: "Marcus Chen",
                          tag: "Billing",
                          pts: 71,
                        },
                      ].map((expert) => (
                        <div
                          key={expert.name}
                          className="flex items-center gap-2.5"
                        >
                          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-[10px] font-normal text-chart-2">
                            {expert.initials}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-normal text-foreground">
                              {expert.name}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                              {expert.tag}, {expert.pts} pts
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-t border-border/60 py-24 md:py-32"
        >
          <div className="mx-auto max-w-5xl px-6">
            <Reveal delay={60}>
              <h2 className="text-balance text-3xl font-medium leading-tight md:text-4xl">
                From question to answer in seconds.
              </h2>
            </Reveal>

            <div className="mt-12 space-y-6">
              <Reveal delay={100}>
                <div className="border border-border bg-card p-5">
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <FolderIcon className="size-6 shrink-0 text-chart-2" />
                        <h3 className="text-xl font-medium text-foreground">
                          Engineering
                        </h3>
                      </div>
                      <p className="ml-8 text-sm text-muted-foreground">
                        Runbooks, architecture notes, and launch questions.
                      </p>
                    </div>
                    <div className="hidden items-center gap-2 sm:flex">
                      <Button variant="outline" size="sm">
                        <QuestionMarkIcon className="size-3.5" />
                        Ask
                      </Button>
                      <Button size="sm">
                        <FileIcon className="size-3.5" />
                        New doc
                      </Button>
                    </div>
                  </div>

                  <div className="mb-6 grid grid-cols-2 divide-x divide-border border border-border bg-background">
                    <div className="px-4 py-3">
                      <p className="text-xs font-normal text-muted-foreground">
                        Documents
                      </p>
                      <p className="mt-1.5 text-2xl font-medium leading-none tracking-tight text-foreground tabular-nums">
                        12
                      </p>
                    </div>
                    <div className="px-4 py-3">
                      <p className="text-xs font-normal text-muted-foreground">
                        Questions asked
                      </p>
                      <p className="mt-1.5 text-2xl font-medium leading-none tracking-tight text-foreground tabular-nums">
                        9
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-xs font-normal text-muted-foreground">
                          Documents
                        </h4>
                        <span className="text-[11px] text-muted-foreground">
                          New doc
                        </span>
                      </div>
                      <div className="space-y-2">
                        {MOCK_DOCS.map((doc) => (
                          <div
                            key={doc.title}
                            className="flex items-center gap-3 border border-border bg-background p-3"
                          >
                            <div className="flex size-8 shrink-0 items-center justify-center border border-border bg-muted/40">
                              <FileIcon className="size-4 text-muted-foreground" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-normal text-foreground">
                                {doc.title}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {doc.author}
                              </p>
                            </div>
                            <div className="hidden shrink-0 items-center gap-1 text-xs text-muted-foreground sm:flex">
                              <ClockIcon className="size-3" />
                              {doc.date}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-xs font-normal text-muted-foreground">
                          Questions
                        </h4>
                        <span className="text-[11px] text-muted-foreground">
                          Ask a question
                        </span>
                      </div>
                      <div className="space-y-2">
                        {MOCK_QUESTIONS.map((question) => (
                          <div
                            key={question.title}
                            className="flex items-center gap-3 border border-border bg-background p-3"
                          >
                            <div className="flex size-8 shrink-0 items-center justify-center border border-border bg-muted/40">
                              <QuestionMarkIcon className="size-4 text-chart-2" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-normal text-foreground">
                                {question.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {question.meta}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {STEPS.map((step, index) => (
                  <Reveal key={step.title} delay={150 + index * 70}>
                    <Card className="h-full">
                      <CardContent>
                        <h3 className="text-sm font-medium">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                          {step.body}
                        </p>
                      </CardContent>
                    </Card>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Tech credibility */}
        <section className="border-t border-border/60 py-24 md:py-32">
          <div className="mx-auto max-w-5xl px-6">
            <Reveal delay={60}>
              <h2 className="text-balance text-3xl font-medium leading-tight md:text-4xl">
                Built for production, not demos.
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {TECH_CARDS.map((tech, index) => (
                <Reveal key={tech.title} delay={80 + index * 60}>
                  <div className="group h-full border border-border bg-card p-5 transition-colors hover:border-chart-2/40">
                    <tech.icon className="mb-3 size-4 text-chart-2" />
                    <h3 className="text-[13px] font-medium">{tech.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {tech.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Use cases */}
        <section className="border-t border-border/60 py-24 md:py-32">
          <div className="mx-auto max-w-4xl px-6">
            <Reveal delay={60}>
              <h2 className="text-balance text-3xl font-medium leading-tight md:text-4xl">
                Built for teams that move fast and
                <br className="hidden md:block" />
                can&rsquo;t afford to lose knowledge.
              </h2>
            </Reveal>

            <div className="mt-10 border-t border-border">
              {USE_CASES.map((useCase, index) => (
                <Reveal key={useCase.title} delay={100 + index * 80}>
                  <div className="flex flex-col gap-4 border-b border-border py-6 sm:flex-row sm:items-start sm:gap-5">
                    <div className="flex size-9 shrink-0 items-center justify-center border border-border bg-muted/40">
                      <useCase.icon className="size-4 text-chart-2" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-medium">
                        {useCase.title}
                      </h3>
                      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {useCase.body}
                      </p>
                    </div>
                    <div className="w-full shrink-0 sm:w-40">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>
                          {index === 0
                            ? "Runbooks"
                            : index === 1
                              ? "Specs"
                              : "FAQs"}
                        </span>
                        <span className="tabular-nums">
                          {index === 0 ? "184" : index === 1 ? "96" : "42"}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 bg-border">
                        <div
                          className="h-full bg-chart-2"
                          style={{ width: `${72 - index * 12}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border/60 bg-[url('/cta.png')] bg-cover py-24 md:py-32">
          <div className="mx-auto max-w-5xl px-6">
            <div className="grid items-center gap-8 border border-border bg-background/85 p-6 backdrop-blur md:grid-cols-[1fr_auto] md:p-8">
              <div>
                <Reveal delay={80}>
                  <h2 className="text-balance text-2xl font-medium leading-tight md:text-3xl">
                    Your team&rsquo;s knowledge shouldn&rsquo;t
                    <br className="hidden md:block" />
                    live in one person&rsquo;s head.
                  </h2>
                </Reveal>
                <Reveal delay={140}>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Conflux is free, open source, and ready to use today.
                  </p>
                </Reveal>
              </div>
              <Reveal delay={200}>
                <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
                  <Button size="lg" asChild>
                    <Link href="/login">Get started free</Link>
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <Link
                      href="https://github.com/imgeekk/Conflux"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <GithubLogoIcon className="size-3.5" />
                      Star on GitHub
                    </Link>
                  </Button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <img src="/logo.png" alt="Conflux Logo" className="size-4" />
            <span>Conflux. Team knowledge that compounds.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <a
              href="https://github.com/imgeekk/Conflux"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl items-center justify-center px-6 pt-6 text-[11px] text-muted-foreground">
          Built by{" "}
          <Link
            href="https://github.com/imgeekk"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 font-normal text-foreground underline-offset-4 transition-colors hover:text-chart-2 hover:underline"
          >
            Maniac
          </Link>
        </div>
      </footer>
    </div>
  );
}
