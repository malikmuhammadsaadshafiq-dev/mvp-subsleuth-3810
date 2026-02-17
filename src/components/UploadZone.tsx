'use client';

import { useState, useRef } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFileSelect: (content: string, filename: string) => void;
  isProcessing?: boolean;
}

export function UploadZone({ onFileSelect, isProcessing }: UploadZoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      alert("File too large. Max 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onFileSelect(text, file.name);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      className={cn(
        "relative border-2 border-dashed rounded-xl p-8 transition-all duration-150 cursor-pointer",
        dragActive 
          ? "border-[#a78bfa] bg-[#a78bfa]/10" 
          : "border-white/[0.08] bg-[#141414] hover:border-white/[0.15]",
        isProcessing && "opacity-50 pointer-events-none"
      )}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".eml,.mbox,.txt,.html"
        onChange={handleChange}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-3 text-center">
        {isProcessing ? (
          <>
            <div className="w-8 h-8 border-2 border-[#a78bfa] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-white/60">Analyzing receipt...</p>
          </>
        ) : (
          <>
            <div className="p-3 rounded-full bg-white/[0.05]">
              <Upload className="w-6 h-6 text-[#a78bfa]" />
            </div>
            <div>
              <p className="text-sm font-medium text-white/90 mb-1">
                Drop email receipt or click to browse
              </p>
              <p className="text-xs text-white/40">
                Supports .eml, .mbox, .txt, .html
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}