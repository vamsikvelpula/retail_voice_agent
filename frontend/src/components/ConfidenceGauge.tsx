"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ConfidenceGaugeProps {
  score: number;
}

export default function ConfidenceGauge({ score }: ConfidenceGaugeProps) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    // Animate display number
    const duration = 1000; // ms
    const startTime = performance.now();
    
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(ease * score));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [score]);

  // SVG parameters
  const radius = 70;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Determine color theme based on score
  let colorClass = "from-cyan-400 to-indigo-500";
  let textColorClass = "text-cyan-400";
  if (score < 50) {
    colorClass = "from-red-500 to-orange-500";
    textColorClass = "text-red-400";
  } else if (score < 80) {
    colorClass = "from-yellow-400 to-amber-500";
    textColorClass = "text-yellow-400";
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 h-full">
      <div className="relative flex items-center justify-center">
        {/* Animated outer glow circle */}
        <div className="absolute inset-0 rounded-full blur-xl opacity-20 bg-gradient-to-tr from-cyan-400 to-indigo-500" />
        
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
          {/* Base track */}
          <circle
            stroke="rgba(255, 255, 255, 0.05)"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Active progress */}
          <motion.circle
            stroke="url(#gauge-gradient)"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + " " + circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00d4ff" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            {displayScore}%
          </span>
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mt-1">
            Confidence
          </span>
        </div>
      </div>
      
      <p className="text-xs text-gray-400 text-center mt-4 max-w-[200px]">
        Calculated from source authority, citation overlap, and logic consistency.
      </p>
    </div>
  );
}
