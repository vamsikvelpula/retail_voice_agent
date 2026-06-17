"use client";

import React, { useState } from "react";
import { Check, ShieldAlert, ExternalLink, HelpCircle, ArrowUpDown } from "lucide-react";
import { ClaimVerification } from "../lib/types";

interface EvidenceTableProps {
  claims: ClaimVerification[];
}

type SortField = "claim" | "confidence_score" | "status";

export default function EvidenceTable({ claims }: EvidenceTableProps) {
  const [sortField, setSortField] = useState<SortField>("confidence_score");
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const sortedClaims = [...claims].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    
    if (typeof valA === "string" && typeof valB === "string") {
      return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    if (typeof valA === "number" && typeof valB === "number") {
      return sortAsc ? valA - valB : valB - valA;
    }
    return 0;
  });

  const getDomain = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace("www.", "");
    } catch {
      return url;
    }
  };

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-white/5 bg-white/[0.01]">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.02] text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <th 
              onClick={() => handleSort("claim")} 
              className="py-4 px-6 cursor-pointer hover:text-white transition-colors"
            >
              <div className="flex items-center gap-1.5">
                Claim / Statement
                <ArrowUpDown className="w-3.5 h-3.5" />
              </div>
            </th>
            <th className="py-4 px-6">Sources Alignment</th>
            <th 
              onClick={() => handleSort("confidence_score")} 
              className="py-4 px-6 cursor-pointer hover:text-white transition-colors w-[150px]"
            >
              <div className="flex items-center gap-1.5">
                Confidence
                <ArrowUpDown className="w-3.5 h-3.5" />
              </div>
            </th>
            <th 
              onClick={() => handleSort("status")} 
              className="py-4 px-6 cursor-pointer hover:text-white transition-colors w-[120px]"
            >
              <div className="flex items-center gap-1.5">
                Status
                <ArrowUpDown className="w-3.5 h-3.5" />
              </div>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 text-sm text-gray-300">
          {sortedClaims.map((item, idx) => (
            <tr key={idx} className="hover:bg-white/[0.01] transition-all">
              {/* Claim Description */}
              <td className="py-4 px-6 leading-relaxed max-w-[400px]">
                {item.claim}
              </td>
              
              {/* Alignments */}
              <td className="py-4 px-6">
                <div className="flex flex-col gap-2">
                  {/* Supporting Sources */}
                  {item.supporting_sources && item.supporting_sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                        Pro
                      </span>
                      {item.supporting_sources.map((url, sIdx) => (
                        <a
                          key={sIdx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-gray-400 hover:text-cyan-400 hover:underline transition-all bg-white/[0.03] px-2 py-0.5 rounded border border-white/5"
                        >
                          {getDomain(url)}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Conflicting Sources */}
                  {item.conflicting_sources && item.conflicting_sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="text-[10px] uppercase font-bold text-red-400 bg-red-950/40 border border-red-500/20 px-1.5 py-0.5 rounded">
                        Con
                      </span>
                      {item.conflicting_sources.map((url, cIdx) => (
                        <a
                          key={cIdx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 hover:underline transition-all bg-white/[0.03] px-2 py-0.5 rounded border border-white/5"
                        >
                          {getDomain(url)}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </td>
              
              {/* Confidence Score */}
              <td className="py-4 px-6">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 w-16 bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${
                        item.confidence_score >= 0.85 
                          ? "from-cyan-400 to-indigo-500" 
                          : item.confidence_score >= 0.60
                            ? "from-amber-400 to-amber-500"
                            : "from-red-500 to-orange-500"
                      }`}
                      style={{ width: `${item.confidence_score * 100}%` }}
                    />
                  </div>
                  <span className="font-semibold text-xs tabular-nums text-gray-200">
                    {Math.round(item.confidence_score * 100)}%
                  </span>
                </div>
              </td>
              
              {/* Verification Status */}
              <td className="py-4 px-6">
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  item.status === "verified"
                    ? "bg-emerald-950/30 border-emerald-500/20 text-emerald-400"
                    : item.status === "disputed"
                      ? "bg-amber-950/30 border-amber-500/20 text-amber-400 animate-pulse"
                      : "bg-gray-850 border-gray-700 text-gray-400"
                }`}>
                  {item.status === "verified" && <Check className="w-3 h-3" />}
                  {item.status === "disputed" && <ShieldAlert className="w-3 h-3" />}
                  {item.status === "unverified" && <HelpCircle className="w-3 h-3" />}
                  {item.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
