"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Layers, Cpu, Database, TerminalSquare, Braces, Code2 } from "lucide-react";

const TECH_STACK = [
  { name: "Next.js 16", icon: Layers },
  { name: "React 19", icon: Code2 },
  { name: "Qwen-VL API", icon: Cpu },
  { name: "TypeScript", icon: TerminalSquare },
  { name: "Tailwind CSS", icon: Braces },
  { name: "shadcn/ui", icon: Database },
];

function Reveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  direction?: "up" | "left" | "right";
  className?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);

  const getTransform = () => {
    if (direction === "up") return "translateY(50px)";
    if (direction === "left") return "translateX(-50px)";
    if (direction === "right") return "translateX(50px)";
    return "translateY(0)";
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translate(0)" : getTransform(),
        transition: `all 0.9s cubic-bezier(0.17, 0.55, 0.55, 1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans">
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-fade-in {
          animation: fadeSlideIn 0.8s ease-out forwards;
          opacity: 0;
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .delay-500 { animation-delay: 0.5s; }
      `}</style>

      {/* === HERO === */}
      <section className="relative w-full overflow-hidden min-h-screen flex items-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black" />
          <div className="absolute top-1/4 right-1/4 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />
          <div className="absolute bottom-1/4 left-1/4 h-64 w-64 rounded-full bg-indigo-500/5 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-8">
              <div className="animate-fade-in delay-100">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-md">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    AI-Powered Drawing Analysis
                  </span>
                </div>
              </div>

              <h1 className="animate-fade-in delay-200 text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tighter leading-[1.1]">
                Parse structural<br />
                drawings with <br />
                <span className="bg-gradient-to-br from-white via-white/90 to-white/30 bg-clip-text text-transparent">
                  AI precision
                </span>
              </h1>

              <p className="animate-fade-in delay-300 max-w-xl text-lg text-zinc-400 leading-relaxed">
                Upload construction blueprints and let vision AI extract structured component data
                — beams, columns, walls, foundations — in seconds instead of hours.
              </p>

              <div className="animate-fade-in delay-400 flex flex-col sm:flex-row gap-4">
                <a href="/workspace" className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-semibold text-zinc-950 transition-all hover:scale-[1.02] hover:bg-zinc-200 active:scale-[0.98]">
                  Open Workspace
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a href="#features" className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-8 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10 hover:border-white/20">
                  Explore Features
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="animate-fade-in delay-500 relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 border border-blue-500/30">
                      <Layers className="w-7 h-7 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-xl font-bold tracking-tight">Drawing Clean UI</div>
                      <div className="text-sm text-zinc-400">v0.1.0</div>
                    </div>
                  </div>
                  <div className="h-px w-full bg-white/10" />
                  <div className="space-y-3 text-sm text-zinc-400">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      Supports G101 standard structural drawings
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      Real-time AI parsing via Qwen-VL
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      Editable data table with JSON/CSV export
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      Built-in history & local storage
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* === FEATURES === */}
      <section id="features" className="py-32 px-4 border-t border-white/5 relative bg-zinc-900/20">
        <div className="max-w-6xl mx-auto">
          <Reveal direction="up">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center tracking-tight">
              How It Works
            </h2>
            <p className="text-zinc-500 text-center mb-16 max-w-2xl mx-auto">
              Three steps from blueprint to structured data
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Reveal direction="left" delay={0.1}>
              <div className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors group h-full">
                <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center mb-6 border border-blue-500/30">
                  <Layers className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Upload Blueprint</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Drag & drop or click to upload structural drawing screenshots.
                  Images are automatically compressed client-side for fast processing.
                </p>
              </div>
            </Reveal>

            <Reveal direction="up" delay={0.2}>
              <div className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors group h-full">
                <div className="w-12 h-12 rounded-lg bg-indigo-500/20 flex items-center justify-center mb-6 border border-indigo-500/30">
                  <Cpu className="w-6 h-6 text-indigo-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-xl font-semibold mb-3">AI Parsing</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  The Qwen vision model analyzes the drawing against G101 construction standards
                  and extracts component details including dimensions, reinforcement, and axis locations.
                </p>
              </div>
            </Reveal>

            <Reveal direction="right" delay={0.3}>
              <div className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors group h-full">
                <div className="w-12 h-12 rounded-lg bg-emerald-500/20 flex items-center justify-center mb-6 border border-emerald-500/30">
                  <Database className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Export Results</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Review and edit the extracted data in an interactive table.
                  Export to JSON or CSV for integration with your engineering workflow.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* === TECH STACK MARQUEE === */}
      <section className="py-24 px-4 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <Reveal direction="up">
            <h2 className="text-2xl md:text-3xl font-bold mb-12 text-center tracking-tight">
              Built With
            </h2>
          </Reveal>

          <div
            className="relative flex overflow-hidden"
            style={{
              maskImage: "linear-gradient(to right, transparent, black 20%, black 80%, transparent)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black 20%, black 80%, transparent)",
            }}
          >
            <div className="animate-marquee flex gap-16 whitespace-nowrap px-4">
              {[...TECH_STACK, ...TECH_STACK, ...TECH_STACK].map((tech, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 opacity-50 transition-all hover:opacity-100 hover:scale-105 cursor-default grayscale hover:grayscale-0"
                >
                  <tech.icon className="h-7 w-7 text-blue-400" />
                  <span className="text-xl font-bold text-white tracking-tight">
                    {tech.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* === CTA === */}
      <section className="py-32 px-4 border-t border-white/5 bg-zinc-900/20">
        <div className="max-w-3xl mx-auto text-center">
          <Reveal direction="up">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 tracking-tight">
              Ready to try it?
            </h2>
            <p className="text-zinc-400 text-lg mb-10">
              Upload a structural drawing and see AI-powered extraction in action.
            </p>
            <a
              href="/workspace"
              className="group inline-flex items-center gap-2 rounded-full bg-white px-10 py-5 text-base font-semibold text-zinc-950 transition-all hover:scale-[1.02] hover:bg-zinc-200 active:scale-[0.98]"
            >
              Launch Workspace
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* === FOOTER === */}
      <footer className="py-12 border-t border-white/5 text-center text-zinc-500 text-sm">
        <p>Drawing Clean UI &mdash; AI-powered structural drawing analysis</p>
      </footer>
    </div>
  );
}
