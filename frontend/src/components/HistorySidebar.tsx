"use client";

import React from "react";
import { History, Trash2, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { ResearchRun } from "../lib/types";

interface HistorySidebarProps {
  history: ResearchRun[];
  activeTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  onClearHistory: () => void;
  loading: boolean;
}

export default function HistorySidebar({
  history,
  activeTaskId,
  onSelectTask,
  onClearHistory,
  loading
}: HistorySidebarProps) {
  return (
    <aside className="w-full lg:w-80 flex-shrink-0 flex flex-col h-full border-b lg:border-b-0 lg:border-r border-white/5 bg-white/[0.01]/10 backdrop-blur-md">
      
      {/* Header */}
      <div className="p-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span className="font-extrabold tracking-tight text-white">ResearchOS</span>
        </div>
        
        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg transition-all"
            title="Clear all history"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-widest px-2 mb-3">
          <History className="w-3.5 h-3.5" />
          <span>Research Log</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-8">
            No research logs found. Submit a query to start.
          </p>
        ) : (
          history.map((run) => {
            const isActive = activeTaskId === run.id;
            return (
              <button
                key={run.id}
                onClick={() => onSelectTask(run.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left group ${
                  isActive
                    ? "bg-cyan-500/10 border-cyan-500/20 text-white"
                    : "bg-transparent border-transparent text-gray-400 hover:bg-white/[0.02] hover:text-gray-200"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p className="text-sm font-semibold truncate leading-snug">
                    {run.query}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-1">
                    {new Date(run.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
                <ChevronRight className={`w-4 h-4 text-gray-650 transition-transform ${
                  isActive ? "text-cyan-400 translate-x-0.5" : "opacity-0 group-hover:opacity-100"
                }`} />
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
