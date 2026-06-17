"use client";

import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Circle, AlertCircle } from "lucide-react";
import { ResearchStep } from "../lib/types";

interface WorkflowAnimationProps {
  steps: ResearchStep[];
}

export default function WorkflowAnimation({ steps }: WorkflowAnimationProps) {
  return (
    <div className="w-full py-6 px-4">
      <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        
        {/* Horizontal connector line for large screens */}
        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-gray-800 -translate-y-1/2 hidden md:block z-0" />
        
        {steps.map((step, idx) => {
          const isPending = step.status === "pending";
          const isInProgress = step.status === "in_progress";
          const isCompleted = step.status === "completed";
          const isFailed = step.status === "failed";

          return (
            <div 
              key={step.id} 
              className="flex md:flex-col items-center gap-4 md:gap-3 flex-1 relative z-10 w-full"
            >
              {/* Animated status ring */}
              <div className="relative">
                {isInProgress && (
                  <motion.div 
                    className="absolute -inset-2 rounded-full bg-cyan-500/20 blur"
                    animate={{ scale: [1, 1.25, 1], opacity: [0.3, 0.7, 0.3] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  />
                )}
                
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    isCompleted 
                      ? "bg-emerald-950/40 border-emerald-500 text-emerald-400" 
                      : isInProgress 
                        ? "bg-cyan-950/40 border-cyan-400 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]" 
                        : isFailed
                          ? "bg-red-950/40 border-red-500 text-red-400"
                          : "bg-gray-950 border-gray-800 text-gray-500"
                  }`}
                >
                  {isCompleted && <CheckCircle2 className="w-5 h-5" />}
                  {isInProgress && <Loader2 className="w-5 h-5 animate-spin" />}
                  {isFailed && <AlertCircle className="w-5 h-5" />}
                  {isPending && <span className="text-sm font-semibold">{idx + 1}</span>}
                </div>
              </div>

              {/* Title & Description */}
              <div className="flex flex-col md:items-center text-left md:text-center">
                <span className={`text-sm font-bold tracking-wide transition-colors ${
                  isCompleted 
                    ? "text-emerald-400" 
                    : isInProgress 
                      ? "text-cyan-400" 
                      : isFailed
                        ? "text-red-400"
                        : "text-gray-400"
                }`}>
                  {step.title}
                </span>
                <span className="text-xs text-gray-500 max-w-[150px] mt-0.5 leading-tight hidden md:block">
                  {step.description}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
