"use client";

import React from "react";
import { ArrowRight, HelpCircle } from "lucide-react";

interface FollowUpListProps {
  questions: string[];
  onSelectQuestion: (question: string) => void;
}

export default function FollowUpList({ questions, onSelectQuestion }: FollowUpListProps) {
  if (!questions || questions.length === 0) return null;

  return (
    <div className="space-y-3">
      {questions.map((q, idx) => (
        <button
          key={idx}
          onClick={() => onSelectQuestion(q)}
          className="w-full flex items-center justify-between text-left p-3.5 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] hover:border-cyan-500/20 text-sm text-gray-400 hover:text-white transition-all group"
        >
          <div className="flex items-center gap-3 min-w-0 pr-4">
            <HelpCircle className="w-4.5 h-4.5 text-gray-500 group-hover:text-cyan-400 flex-shrink-0 transition-colors" />
            <span className="truncate font-medium">{q}</span>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all flex-shrink-0" />
        </button>
      ))}
    </div>
  );
}
