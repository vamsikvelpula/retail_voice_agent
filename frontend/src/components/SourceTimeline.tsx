"use client";

import React from "react";
import { Link2, Newspaper, FileText, Globe, GraduationCap } from "lucide-react";
import { SearchSource } from "../lib/types";

interface SourceTimelineProps {
  sources: SearchSource[];
}

export default function SourceTimeline({ sources }: SourceTimelineProps) {
  const getDomain = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace("www.", "");
    } catch {
      return url;
    }
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
      case "sec":
        return <FileText className="w-4 h-4 text-amber-400" />;
      case "news":
        return <Newspaper className="w-4 h-4 text-cyan-400" />;
      case "wikipedia":
        return <GraduationCap className="w-4 h-4 text-emerald-400" />;
      default:
        return <Globe className="w-4 h-4 text-indigo-400" />;
    }
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case "sec":
        return "bg-amber-950/40 border-amber-500/20 text-amber-400";
      case "news":
        return "bg-cyan-950/40 border-cyan-500/20 text-cyan-400";
      case "wikipedia":
        return "bg-emerald-950/40 border-emerald-500/20 text-emerald-400";
      default:
        return "bg-indigo-950/40 border-indigo-500/20 text-indigo-400";
    }
  };

  return (
    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
      {sources.map((source, idx) => (
        <div 
          key={idx} 
          className="relative flex gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-all group"
        >
          {/* Vertical timeline connector */}
          {idx < sources.length - 1 && (
            <div className="absolute left-8 top-12 bottom-[-16px] w-[1px] bg-white/5 z-0 pointer-events-none" />
          )}

          {/* Icon node */}
          <div className="flex-shrink-0 w-8 h-8 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center relative z-10">
            {getSourceIcon(source.source_type)}
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${getBadgeStyle(source.source_type)}`}>
                {source.source_type}
              </span>
              <span className="text-xs text-gray-500 font-medium">
                {getDomain(source.url)}
              </span>
              {source.scraped && (
                <span className="text-[10px] text-cyan-400 bg-cyan-950/30 border border-cyan-500/20 px-1.5 py-0.2 rounded font-bold uppercase">
                  Context.dev Scraped
                </span>
              )}
            </div>

            <h4 className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors truncate">
              {source.title}
            </h4>
            
            <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
              {source.snippet}
            </p>

            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 hover:underline mt-2 transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              Visit Original Link
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
