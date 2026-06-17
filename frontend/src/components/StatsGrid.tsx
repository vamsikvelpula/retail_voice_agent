"use client";

import React from "react";
import { Compass, ShieldCheck, Hash, Hourglass } from "lucide-react";

interface StatsGridProps {
  sourcesCount: number;
  confidenceScore: number;
  numbersCount: number;
  durationSeconds: string;
}

export default function StatsGrid({
  sourcesCount,
  confidenceScore,
  numbersCount,
  durationSeconds
}: StatsGridProps) {
  const stats = [
    {
      title: "Sources Analyzed",
      value: sourcesCount,
      desc: "Cross-referenced URLs",
      icon: <Compass className="w-5 h-5 text-cyan-400" />
    },
    {
      title: "Confidence Score",
      value: `${confidenceScore}%`,
      desc: "Source alignment rate",
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />
    },
    {
      title: "Verified Statistics",
      value: numbersCount,
      desc: "Discovered numbers",
      icon: <Hash className="w-5 h-5 text-indigo-400" />
    },
    {
      title: "Search Duration",
      value: `${durationSeconds}s`,
      desc: "Real-time query speed",
      icon: <Hourglass className="w-5 h-5 text-violet-400" />
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {stats.map((stat, idx) => (
        <div 
          key={idx} 
          className="glass-panel p-5 rounded-2xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
              {stat.title}
            </span>
            <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center">
              {stat.icon}
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              {stat.value}
            </h2>
            <p className="text-[10px] text-gray-400 font-medium mt-1 leading-none">
              {stat.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
