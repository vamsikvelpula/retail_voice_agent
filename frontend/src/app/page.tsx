"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Sparkles, Loader2, Play, ChevronLeft, Trash2, HelpCircle } from "lucide-react";
import { ResearchStep, ResearchRun } from "../lib/types";
import HistorySidebar from "../components/HistorySidebar";
import WorkflowAnimation from "../components/WorkflowAnimation";
import Dashboard from "../components/Dashboard";

export default function Home() {
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<ResearchRun[]>([]);
  const [activeRun, setActiveRun] = useState<ResearchRun | null>(null);
  const [steps, setSteps] = useState<ResearchStep[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);

  // References for reading the SSE stream
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error("Failed to fetch history:", e);
    } finally {
      setLoadingHistory(false);
    }
  };

  const selectTask = async (taskId: string) => {
    setErrorMsg(null);
    setIsRunning(false);
    setActiveRun(null);
    setSteps([]);
    setShowHistoryMobile(false);
    
    try {
      const res = await fetch(`/api/research/${taskId}`);
      if (res.ok) {
        const data = await res.json();
        setActiveRun(data);
      } else {
        setErrorMsg("Failed to retrieve research report details.");
      }
    } catch (e) {
      setErrorMsg("Failed to connect to the backend server.");
    }
  };

  const handleClearHistory = async () => {
    if (confirm("Are you sure you want to clear all research logs?")) {
      try {
        const res = await fetch("/api/research/clear", { method: "POST" });
        if (res.ok) {
          setHistory([]);
          setActiveRun(null);
        }
      } catch (e) {
        console.error("Failed to clear history:", e);
      }
    }
  };

  const stopRunningResearch = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsRunning(false);
    setErrorMsg("Research cancelled by user.");
  };

  const startResearch = async (queryText: string) => {
    if (!queryText.trim()) return;

    setErrorMsg(null);
    setIsRunning(true);
    setActiveRun(null);
    setSteps([]);
    setShowHistoryMobile(false);

    // Initial default steps in case of quick load delay
    const defaultSteps: ResearchStep[] = [
      { id: 1, title: "Generate Plan", description: "Formulating research sub-tasks", status: "in_progress" },
      { id: 2, title: "Generate Queries", description: "Creating intelligent search terms", status: "pending" },
      { id: 3, title: "Search Sources", description: "Retrieving web and data filings", status: "pending" },
      { id: 4, title: "Scrape Pages", description: "Scraping deep markdown from sources", status: "pending" },
      { id: 5, title: "Verify Claims", description: "Fact-checking facts and contradictions", status: "pending" },
      { id: 6, title: "Synthesize Answers", description: "Synthesizing answers and charts", status: "pending" },
      { id: 7, title: "Final Dashboard", description: "Deploying visual research results", status: "pending" }
    ];
    setSteps(defaultSteps);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        throw new Error("HTTP error starting research endpoint");
      }

      if (!response.body) {
        throw new Error("Empty body stream returned from server");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamBuffer = "";
      
      // Temporary research object we accumulate during stream
      let runAccumulator: Partial<ResearchRun> = {
        query: queryText,
        confidence_score: 0.0
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        // Decode binary chunk and add to buffer
        streamBuffer += decoder.decode(value, { stream: true });
        
        // Split by SSE double newline delimiter
        const lines = streamBuffer.split("\n\n");
        streamBuffer = lines.pop() || ""; // Save trailing incomplete line to buffer

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine.startsWith("data: ")) continue;

          try {
            const dataStr = cleanLine.substring(6);
            const packet = JSON.parse(dataStr);
            const { step, payload } = packet;

            if (step === "init") {
              if (payload.steps) setSteps(payload.steps);
            } else if (step === "status") {
              if (payload.steps) setSteps(payload.steps);
            } else if (step === "plan") {
              runAccumulator.plan = payload;
            } else if (step === "queries") {
              runAccumulator.queries = payload;
            } else if (step === "search_results") {
              runAccumulator.sources = payload;
            } else if (step === "scraping") {
              // Update status of scraped sources if wanted, but sources are in search_results
            } else if (step === "evidence") {
              runAccumulator.evidence = payload.claims;
              runAccumulator.confidence_score = payload.overall_confidence;
            } else if (step === "synthesis") {
              runAccumulator.summary = {
                executive_summary: payload.executive_summary,
                key_findings: payload.key_findings,
                trends: payload.trends
              };
              runAccumulator.charts = payload.charts;
              runAccumulator.numbers = payload.numbers;
              runAccumulator.follow_up_questions = payload.follow_up_questions;
              
              // Partially render dashboard while compiling completes
              setActiveRun({
                id: packet.task_id || "temp",
                created_at: new Date().toISOString(),
                status: "active",
                ...runAccumulator
              } as ResearchRun);
            } else if (step === "complete") {
              setActiveRun(payload);
              setIsRunning(false);
              fetchHistory(); // Reload history log
            } else if (step === "error") {
              setErrorMsg(payload || "An unexpected error occurred during research.");
              setIsRunning(false);
            }
          } catch (err) {
            console.error("Error parsing SSE data stream packet:", err);
          }
        }
      }
    } catch (e: any) {
      if (e.name === "AbortError") {
        console.log("Fetch stream aborted successfully.");
      } else {
        console.error("Stream reader connection error:", e);
        setErrorMsg("Failed to stream research. Please check API configurations.");
        setIsRunning(false);
      }
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startResearch(query);
  };

  const selectSuggestedQuestion = (q: string) => {
    setQuery(q);
    startResearch(q);
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden">
      
      {/* Sidebar for Research Logs history */}
      <div className={`${showHistoryMobile ? "block" : "hidden"} lg:block`}>
        <HistorySidebar
          history={history}
          activeTaskId={activeRun?.id || null}
          onSelectTask={selectTask}
          onClearHistory={handleClearHistory}
          loading={loadingHistory}
        />
      </div>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative pb-12">
        
        {/* Top Navbar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 backdrop-blur-md sticky top-0 bg-[#050816]/80 z-20">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowHistoryMobile(!showHistoryMobile)}
              className="lg:hidden p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            >
              History
            </button>
            <div className="logo text-xl font-black bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent lg:hidden">
              ResearchOS
            </div>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-gray-400 font-semibold">
            <a href="#" className="hover:text-cyan-400 transition-colors">Workspace</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Docs</a>
            <a href="https://context.dev" target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 font-bold bg-cyan-950/40 border border-cyan-500/20 px-3 py-1.5 rounded-xl transition-all">
              Context.dev API
            </a>
          </div>
        </header>

        {/* Content Container */}
        <div className="flex-1 max-w-5xl w-full mx-auto px-6 pt-8 space-y-8">
          
          {/* Search box & Hero (When idle or not showing active run) */}
          {!activeRun && !isRunning && (
            <div className="text-center py-12 md:py-20 max-w-2xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/5 text-xs text-cyan-400 font-semibold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Next-gen Research Orchestration
              </div>
              
              <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-none">
                Deep Research <br />
                <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  Automated by Agents.
                </span>
              </h1>
              
              <p className="text-gray-400 text-sm md:text-base leading-relaxed">
                Enter any question. ResearchOS generates a plan, queries indexes, scrapes pages with Context.dev, fact-audits claims, and synthesizes interactive dashboards.
              </p>
            </div>
          )}

          {/* Core Search Bar */}
          {!isRunning && (
            <form onSubmit={handleSearchSubmit} className="max-w-3xl w-full mx-auto">
              <div className="relative group">
                {/* Search field glow */}
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 blur opacity-15 group-hover:opacity-25 transition duration-500" />
                
                <div className="relative flex items-center bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl p-2.5 transition-all">
                  <Search className="w-5 h-5 text-gray-500 ml-3 flex-shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="How many AirPods were sold this year? / OpenAI revenue in 2026..."
                    className="w-full bg-transparent border-0 outline-none focus:ring-0 text-sm md:text-base text-white placeholder-gray-500 px-3 py-2"
                  />
                  <button 
                    type="submit"
                    className="bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 flex-shrink-0"
                  >
                    Research
                    <Play className="w-3.5 h-3.5 fill-white" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Active Running Stepper */}
          {isRunning && (
            <div className="max-w-3xl w-full mx-auto glass-panel p-6 rounded-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                  <span className="font-extrabold text-white text-sm">Deep Agent Workflow Running...</span>
                </div>
                <button
                  onClick={stopRunningResearch}
                  className="text-xs text-red-400 hover:text-red-300 font-bold bg-red-950/30 border border-red-500/20 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Cancel Research
                </button>
              </div>
              
              <div className="text-xs text-gray-400 leading-relaxed font-semibold bg-white/[0.01] p-3 rounded-lg border border-white/5 italic">
                Active Research Task: &quot;{query}&quot;
              </div>

              <WorkflowAnimation steps={steps} />
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="max-w-3xl w-full mx-auto border border-red-500/20 bg-red-950/20 rounded-xl p-4 text-sm text-red-400 flex items-center justify-between">
              <span>{errorMsg}</span>
              <button 
                onClick={() => setErrorMsg(null)}
                className="text-xs font-bold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* suggestions log (when idle) */}
          {!activeRun && !isRunning && (
            <div className="max-w-xl mx-auto space-y-3 pt-6">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest text-center">
                Sample Research Questions
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  "How many AirPods were sold this year?",
                  "What is OpenAI revenue projection in 2026?",
                  "How many Tesla vehicles were delivered in Q1?",
                  "Who owns most of the AI market share?"
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => selectSuggestedQuestion(item)}
                    className="text-xs font-semibold text-gray-400 hover:text-cyan-400 hover:bg-white/[0.02] border border-white/5 bg-white/[0.01]/10 rounded-xl p-3.5 text-left transition-all"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Dashboard Dashboard Panel */}
          {activeRun && !isRunning && (
            <Dashboard 
              run={activeRun} 
              onSelectQuestion={selectSuggestedQuestion} 
            />
          )}

        </div>
      </main>
    </div>
  );
}
