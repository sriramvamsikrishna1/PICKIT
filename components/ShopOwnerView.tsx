
import React, { useState, useEffect } from 'react';
import { PrintJob, Stats, JobStatus } from '../types';
import { getQueueOptimization } from '../services/geminiService';

interface ShopOwnerViewProps {
  jobs: PrintJob[];
  stats: Stats;
  onUpdateJobStatus: (id: string, newStatus: JobStatus) => void;
}

export const ShopOwnerView: React.FC<ShopOwnerViewProps> = ({ jobs, stats, onUpdateJobStatus }) => {
  const [optimization, setOptimization] = useState<string>("Analyzing queue...");

  useEffect(() => {
    const fetchOptimization = async () => {
      const result = await getQueueOptimization(jobs);
      setOptimization(result);
    };
    fetchOptimization();
  }, [jobs]);

  const getStatusBadge = (status: JobStatus) => {
    switch (status) {
      case JobStatus.PRINTING: return <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold uppercase tracking-wider animate-pulse">Printing</span>;
      case JobStatus.READY: return <span className="px-2 py-0.5 rounded-full bg-success/10 text-success text-[10px] font-bold uppercase tracking-wider">Printed</span>;
      case JobStatus.WAITING: return <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-wider">Waiting</span>;
      default: return null;
    }
  };

  return (
    <div className="flex flex-1 flex-col bg-white h-full overflow-hidden">
      <header className="h-20 border-b border-gray-100 px-8 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-4">
          <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <span className="material-symbols-outlined font-bold">storefront</span>
          </div>
          <h1 className="font-extrabold text-xl text-slate-800 tracking-tight">Shop Owner Panel</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-100">
            <div className="size-2 rounded-full bg-success animate-pulse shadow-sm shadow-success/50"></div>
            <span className="text-sm font-bold text-slate-600">System Online</span>
          </div>
          <img 
            src="https://picsum.photos/seed/owner/100/100" 
            className="size-10 rounded-full border-2 border-slate-100 object-cover" 
            alt="Owner"
          />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-72 bg-slate-50 border-r border-slate-100 p-8 flex flex-col gap-8">
          <div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Live Status</h3>
            
            <div className="bg-white p-5 rounded-2xl shadow-card border border-slate-100 mb-4 transition-transform hover:scale-[1.02]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-500 text-sm font-medium">Printers Active</span>
                <span className="material-symbols-outlined text-primary">print</span>
              </div>
              <div className="text-3xl font-black text-slate-800">
                {stats.printersActive}<span className="text-slate-300 font-medium text-xl ml-1">/{stats.totalPrinters}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                <div className="bg-primary h-full w-full rounded-full transition-all duration-500"></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-card border border-slate-100 mb-6 transition-transform hover:scale-[1.02]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-500 text-sm font-medium">In Queue</span>
                <span className="material-symbols-outlined text-warning">pending_actions</span>
              </div>
              <div className="text-3xl font-black text-slate-800">
                {stats.jobsInQueue} <span className="text-sm font-bold text-slate-400 uppercase ml-1">jobs</span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-2">Est. wait: {stats.estimatedWaitMinutes} mins</p>
            </div>

            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-primary text-sm">lightbulb</span>
                <span className="text-[10px] font-black uppercase tracking-wider text-primary">AI Assist</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic">"{optimization}"</p>
            </div>
          </div>

          <div className="mt-auto">
            <div className="bg-indigo-900 text-white p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-xs text-indigo-200 font-bold uppercase tracking-wider mb-1">Today's Revenue</p>
                <p className="text-3xl font-black">₹ {stats.revenueToday.toLocaleString()}</p>
              </div>
              <span className="material-symbols-outlined absolute -bottom-6 -right-6 text-8xl text-indigo-800/40 rotate-12 transition-transform group-hover:scale-110">payments</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-white p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Active Queue</h2>
            <button className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex items-center gap-2 transition-all">
              <span className="material-symbols-outlined text-lg">filter_list</span> Filter
            </button>
          </div>

          <div className="flex flex-col gap-5">
            {jobs.map((job) => (
              <div 
                key={job.id} 
                className={`relative flex flex-col md:flex-row items-start md:items-center justify-between p-5 rounded-2xl border transition-all hover:shadow-lg ${
                  job.status === JobStatus.PRINTING ? 'border-primary/20 bg-primary/[0.02]' : 
                  job.status === JobStatus.READY ? 'border-success/20 bg-success/[0.02]' : 
                  'border-slate-100 bg-white shadow-card'
                }`}
              >
                {job.status === JobStatus.PRINTING && (
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-l-2xl"></div>
                )}
                
                <div className="flex items-center gap-5 mb-5 md:mb-0">
                  <div className={`size-14 rounded-2xl flex items-center justify-center border ${
                    job.type === 'Color' ? 'text-blue-500 bg-blue-50' : 
                    job.type === 'Glossy' ? 'text-purple-500 bg-purple-50' : 
                    'text-red-500 bg-red-50'
                  }`}>
                    <span className="material-symbols-outlined text-2xl">
                      {job.fileName.endsWith('.pdf') ? 'picture_as_pdf' : 'description'}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg leading-tight mb-1">{job.fileName}</h4>
                    <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-base">person</span> {job.userName}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                      <span>{job.pages} Pages ({job.type})</span>
                      {getStatusBadge(job.status)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <button className="flex-1 md:flex-none h-11 px-5 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all">
                    <span className="material-symbols-outlined">visibility</span>
                  </button>
                  
                  {job.status === JobStatus.WAITING ? (
                    <button 
                      onClick={() => onUpdateJobStatus(job.id, JobStatus.PRINTING)}
                      className="flex-1 md:flex-none h-11 px-8 rounded-xl bg-warning hover:bg-warning/90 text-white font-bold text-sm shadow-lg shadow-warning/20 flex items-center justify-center gap-2 transition-all"
                    >
                      <span className="material-symbols-outlined">play_arrow</span>
                      Start Print
                    </button>
                  ) : job.status === JobStatus.PRINTING ? (
                    <button 
                      onClick={() => onUpdateJobStatus(job.id, JobStatus.READY)}
                      className="flex-1 md:flex-none h-11 px-8 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all"
                    >
                      <span className="material-symbols-outlined">done</span>
                      Complete
                    </button>
                  ) : (
                    <button className="flex-1 md:flex-none h-11 px-8 rounded-xl bg-success hover:bg-success/90 text-white font-bold text-sm shadow-lg shadow-success/20 flex items-center justify-center gap-2 transition-all">
                      <span className="material-symbols-outlined">check</span>
                      Mark Ready
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};
