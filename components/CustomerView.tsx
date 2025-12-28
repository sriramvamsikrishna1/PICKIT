
import React, { useEffect, useState } from 'react';
import { CircularTimer } from './CircularTimer';
import { JobStatus, PrintJob } from '../types';
import { getAITip } from '../services/geminiService';
import { Logo } from './Logo';

interface CustomerViewProps {
  currentJob: PrintJob;
}

export const CustomerView: React.FC<CustomerViewProps> = ({ currentJob }) => {
  const [aiTip, setAiTip] = useState<string>("Loading tip...");
  const [timeLeft, setTimeLeft] = useState(8);

  useEffect(() => {
    const fetchTip = async () => {
      const tip = await getAITip(currentJob);
      setAiTip(tip);
    };
    fetchTip();
  }, [currentJob]);

  return (
    <div className="relative w-full h-full bg-white flex flex-col overflow-hidden">
      {/* Mobile Header */}
      <header className="flex flex-col items-center justify-center pt-10 pb-4 px-6 bg-white z-10 shrink-0 border-b border-gray-50">
        <Logo size="md" showTagline />
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col px-6 pb-28">
        <CircularTimer minutes={timeLeft} totalMinutes={12} />

        {/* Status Stepper */}
        <div className="bg-white rounded-3xl p-6 shadow-soft border border-gray-100 mb-6">
          <div className="grid grid-cols-[32px_1fr] gap-x-4">
            {/* Step 1: In Queue */}
            <div className="flex flex-col items-center">
              <div className="size-8 rounded-full bg-success/10 flex items-center justify-center text-success">
                <span className="material-symbols-outlined text-[20px] font-bold">check_circle</span>
              </div>
              <div className="w-[2px] bg-success h-12 my-1 rounded-full"></div>
            </div>
            <div className="flex flex-col pt-1 mb-4">
              <p className="text-[#111118] text-base font-bold">In Queue</p>
              <p className="text-[#616189] text-xs">Your file is waiting for printer #2.</p>
            </div>

            {/* Step 2: Printing */}
            <div className="flex flex-col items-center">
              <div className="size-8 rounded-full bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30">
                <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
              </div>
              <div className="w-[2px] bg-gray-200 h-12 my-1 rounded-full"></div>
            </div>
            <div className="flex flex-col pt-1 mb-4">
              <p className="text-primary text-base font-extrabold">Printing</p>
              <p className="text-[#616189] text-xs">Processing page {currentJob.progress || 12} of {currentJob.pages}...</p>
            </div>

            {/* Step 3: Ready */}
            <div className="flex flex-col items-center">
              <div className="size-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              </div>
            </div>
            <div className="flex flex-col pt-1">
              <p className="text-gray-400 text-base font-semibold">Ready for Pickup</p>
              <p className="text-gray-400 text-xs">Visit Counter A when notified.</p>
            </div>
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 flex gap-4 items-start shadow-sm mb-6">
          <div className="text-primary mt-0.5">
            <span className="material-symbols-outlined">auto_awesome</span>
          </div>
          <div>
            <p className="text-primary text-sm font-bold mb-1">AI Tip</p>
            <p className="text-slate-600 text-sm leading-relaxed">{aiTip}</p>
          </div>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="absolute bottom-0 left-0 w-full p-6 bg-white/80 backdrop-blur-xl border-t border-gray-100">
        <button className="w-full h-14 bg-primary hover:bg-primary/90 transition-all text-white rounded-2xl font-bold text-base flex items-center justify-center gap-3 shadow-xl shadow-primary/30">
          <span className="material-symbols-outlined">upload_file</span>
          Upload New File
        </button>
      </div>
    </div>
  );
};
