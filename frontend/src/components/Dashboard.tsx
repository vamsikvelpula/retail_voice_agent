"use client";

import React from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  BarChart, Bar, LineChart, Line, ResponsiveContainer 
} from "recharts";
import { FileText, Compass, TrendingUp, Sparkles, Image as ImageIcon } from "lucide-react";

import { ResearchRun } from "../lib/types";
import StatsGrid from "./StatsGrid";
import ConfidenceGauge from "./ConfidenceGauge";
import EvidenceTable from "./EvidenceTable";
import SourceTimeline from "./SourceTimeline";
import FollowUpList from "./FollowUpList";

interface DashboardProps {
  run: ResearchRun;
  onSelectQuestion: (question: string) => void;
}

export default function Dashboard({ run, onSelectQuestion }: DashboardProps) {
  // Format search duration mock if not stored
  const duration = run.sources ? (run.sources.length * 0.3 + 1.2).toFixed(1) : "2.4";

  // Recharts color palette
  const chartColor = "#00d4ff"; // Cyan
  const chartColor2 = "#8b5cf6"; // Violet

  const renderChart = (chart: any) => {
    const data = chart.data || [];
    
    switch (chart.type) {
      case "line":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} />
              <YAxis stroke="#6b7280" style={{ fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ background: "rgba(10, 15, 30, 0.9)", borderColor: "rgba(255,255,255,0.1)", borderRadius: 8 }} 
                labelStyle={{ color: "#fff", fontWeight: "bold" }}
              />
              <Line type="monotone" dataKey="value" stroke={chartColor} strokeWidth={3} dot={{ fill: chartColor, strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case "area":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} />
              <YAxis stroke="#6b7280" style={{ fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ background: "rgba(10, 15, 30, 0.9)", borderColor: "rgba(255,255,255,0.1)", borderRadius: 8 }} 
                labelStyle={{ color: "#fff", fontWeight: "bold" }}
              />
              <Area type="monotone" dataKey="value" stroke={chartColor} fillOpacity={1} fill="url(#colorArea)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case "bar":
      default:
        return (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} />
              <YAxis stroke="#6b7280" style={{ fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ background: "rgba(10, 15, 30, 0.9)", borderColor: "rgba(255,255,255,0.1)", borderRadius: 8 }} 
                labelStyle={{ color: "#fff", fontWeight: "bold" }}
              />
              <Bar dataKey="value" fill={chartColor} radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search Query Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2.5 py-1 rounded-full">
            Active Intelligence Report
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-2.5">
            {run.query}
          </h1>
        </div>
      </div>

      {/* Metrics Row */}
      <StatsGrid
        sourcesCount={run.sources?.length || 0}
        confidenceScore={Math.round(run.confidence_score)}
        numbersCount={run.numbers?.length || 0}
        durationSeconds={duration}
      />

      {/* 2-Column Summary and Confidence */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Executive Summary & Findings */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-5">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">AI Executive Summary</h3>
          </div>
          
          <div 
            className="text-gray-300 leading-relaxed text-sm space-y-4 markdown"
            dangerouslySetInnerHTML={{ 
              __html: run.summary?.executive_summary
                ? run.summary.executive_summary
                    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
                    .replace(/\n\n/g, '<br/><br/>')
                : "No summary generated." 
            }}
          />

          {/* Key Findings list */}
          {run.summary?.key_findings && run.summary.key_findings.length > 0 && (
            <div className="mt-6">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Key Findings</h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {run.summary.key_findings.map((finding, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start bg-white/[0.01] border border-white/5 p-3 rounded-xl">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span className="text-gray-300 leading-snug">{finding}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Confidence Meter Card */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between h-full">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Compass className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Audit Meter</h3>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <ConfidenceGauge score={run.confidence_score} />
          </div>
        </div>

      </div>

      {/* Numbers Found Block */}
      {run.numbers && run.numbers.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Discovered Statistics & Metrics</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {run.numbers.map((item, idx) => (
              <div key={idx} className="bg-white/[0.01] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:bg-white/[0.02] transition-colors">
                <div className="text-2xl font-extrabold text-cyan-400 tracking-tight">
                  {item.value}
                </div>
                <div className="text-xs text-gray-400 mt-2 font-medium leading-relaxed flex-1">
                  {item.description}
                </div>
                {item.source_url && (
                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-gray-500 hover:text-cyan-400 hover:underline mt-3 inline-block truncate"
                  >
                    Source: {item.source_url}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts & Graphics Section */}
      {run.charts && run.charts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart visualizers */}
          <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white">Financial & Volume Visualizations</h3>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {run.charts.map((chart, idx) => (
                <div key={idx} className="bg-white/[0.01] border border-white/5 p-4 rounded-xl">
                  <h4 className="text-sm font-bold text-gray-300 mb-4">{chart.title}</h4>
                  {renderChart(chart)}
                </div>
              ))}
            </div>
          </div>

          {/* Research Images Gallery */}
          <div className="glass-panel p-6 rounded-2xl">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
              <ImageIcon className="w-5 h-5 text-violet-400" />
              <h3 className="text-lg font-bold text-white">Intel Images</h3>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {run.images?.map((img, idx) => (
                <div key={idx} className="group relative rounded-xl overflow-hidden aspect-video border border-white/5">
                  <img 
                    src={img.url} 
                    alt={img.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                    <span className="text-[10px] font-semibold text-gray-200">
                      {img.caption}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Evidence Table (Claim alignments) */}
      {run.evidence && run.evidence.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Fact Audit & Evidence Verification</h3>
          </div>
          <EvidenceTable claims={run.evidence} />
        </div>
      )}

      {/* 2-Column: Sources timeline and Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Source cards timeline */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">Verified Citations</h3>
          </div>
          <SourceTimeline sources={run.sources || []} />
        </div>

        {/* Suggested Follow ups */}
        {run.follow_up_questions && run.follow_up_questions.length > 0 && (
          <div className="glass-panel p-6 rounded-2xl h-fit">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
              <Compass className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white">Explore Next</h3>
            </div>
            <FollowUpList 
              questions={run.follow_up_questions} 
              onSelectQuestion={onSelectQuestion} 
            />
          </div>
        )}

      </div>

    </div>
  );
}
