import React from 'react';
import { GraduationCap } from 'lucide-react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className = "", showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative flex items-center">
        <span className="text-3xl md:text-2xl font-black tracking-tighter text-white uppercase italic">
          PerTui
        </span>
        <div className="ml-1 w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
      </div>
    </div>
  );
}
