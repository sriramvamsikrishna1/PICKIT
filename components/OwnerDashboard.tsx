import React, { useState, useEffect, useRef } from 'react';
import { ShopConfig, PrintJob, JobStatus, Stats } from '../types';
import { getQueueOptimization } from '../services/geminiService';
import { Logo } from './Logo';

interface OwnerDashboardProps {
  shop: ShopConfig | null;
  jobs: PrintJob[];
  stats: Stats;
  onUpdateJobStatus: (id: string, status: JobStatus) => void;
  onShopSetup: (config: ShopConfig) => void;
  onOpenShopSettings: () => void;
}

const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-slate-700 rounded-xl ${className}`}></div>
);

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ shop, jobs, stats, onUpdateJobStatus, onShopSetup, onOpenShopSettings }) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const [isEditingRates, setIsEditingRates] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rates, setRates] = useState(shop?.rates || { bw_single: 2, bw_double: 3, color_single: 5, color_double: 8 });
  const [upiDetails, setUpiDetails] = useState({ upiId: shop?.upiId || '', upiPhone: shop?.upiPhone || '' });
  const [optimization, setOptimization] = useState<string>("");
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (shop?.id && qrCanvasRef.current && (window as any).QRCode) {
      (window as any).QRCode.toCanvas(qrCanvasRef.current, shop.id, {
        width: 150,
        margin: 2,
        color: { dark: '#1313ec', light: '#ffffff' }
      });
    }
  }, [shop?.id]);

  useEffect(() => {
    if (jobs.length > 0) {
      setIsAnalyzing(true);
      getQueueOptimization(jobs)
        .then(res => setOptimization(res))
        .catch(() => setOptimization("Prioritize smaller jobs for faster turnaround."))
        .finally(() => setIsAnalyzing(false));
    }
  }, [jobs.length]);

  const handleCopyId = () => {
    if (shop?.id) {
      navigator.clipboard.writeText(shop.id);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const saveSettings = () => {
    if (shop) {
      const updatedShop = { ...shop, rates, upiId: upiDetails.upiId, upiPhone: upiDetails.upiPhone };
      onShopSetup(updatedShop);
      setIsEditingRates(false);
    }
  };

  const activeJobs = jobs.filter(j => j.status !== JobStatus.COMPLETED && j.status !== JobStatus.PENDING_PAYMENT);
  const completedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED);

  const labelClass = "text-[9px] font-black uppercase text-gray-800 dark:text-slate-400 tracking-wider mb-1 block";
  const inputClass = "w-full h-11 bg-white dark:bg-slate-900 border-2 border-gray-400 dark:border-slate-700 rounded-xl px-4 font-black text-sm text-gray-900 dark:text-white focus:border-primary focus:outline-none transition-all shadow-sm";

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-slate-900 h-full overflow-hidden">
      <header className="h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <span className="material-symbols-outlined font-black text-sm">storefront</span>
          </div>
          <h2 className="font-black text-gray-900 dark:text-white text-sm">Shop Management</h2>
        </div>
        <button onClick={() => setIsEditingRates(!isEditingRates)} className="h-10 px-4 rounded-xl bg-gray-100 dark:bg-slate-700 font-black text-gray-900 dark:text-white text-xs flex items-center gap-2 transition-all active:scale-95 shadow-sm border border-gray-200 dark:border-transparent">
          <span className="material-symbols-outlined text-sm font-black">payments</span> {isEditingRates ? "Close Settings" : "Rates & Payments"}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            {isEditingRates ? (
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-xl border-2 border-gray-200 dark:border-slate-700 animate-in fade-in space-y-8">
                <div>
                  <h3 className="text-[10px] font-black uppercase text-gray-600 dark:text-slate-400 tracking-[0.2em] mb-4">💰 Print Rates (₹)</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className={labelClass}>B/W Single</label>
                      <input type="number" value={rates.bw_single} onChange={e => setRates({...rates, bw_single: parseFloat(e.target.value)})} className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className={labelClass}>B/W Double</label>
                      <input type="number" value={rates.bw_double} onChange={e => setRates({...rates, bw_double: parseFloat(e.target.value)})} className={inputClass} />
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-[10px] font-black uppercase text-gray-600 dark:text-slate-400 tracking-[0.2em] mb-4">🏦 Payment Info</h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className={labelClass}>UPI ID</label>
                      <input placeholder="shop@upi" value={upiDetails.upiId} onChange={e => setUpiDetails({...upiDetails, upiId: e.target.value})} className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className={labelClass}>UPI Mobile</label>
                      <input maxLength={10} value={upiDetails.upiPhone} onChange={e => setUpiDetails({...upiDetails, upiPhone: e.target.value.replace(/\D/g, '')})} className={inputClass} />
                    </div>
                  </div>
                </div>
                <button onClick={saveSettings} className="w-full h-12 bg-primary text-white rounded-xl font-black shadow-lg shadow-primary/20 active:scale-95 transition-transform">Save Settings</button>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-xl border-2 border-gray-200 dark:border-slate-700 text-center">
                <h3 className="text-[10px] font-black uppercase text-gray-500 dark:text-slate-400 tracking-[0.2em] mb-6">🏪 Your Shop Profile</h3>
                <div className="bg-white p-3 rounded-2xl border-2 border-gray-200 inline-block mb-6 shadow-inner">
                  <canvas ref={qrCanvasRef}></canvas>
                </div>
                <div className="mb-6">
                  <p className="text-xl font-black text-gray-900 dark:text-white leading-tight">{shop?.name}</p>
                  <p className="text-xs text-gray-800 dark:text-slate-400 font-black mt-1 line-clamp-2 px-4">{shop?.address}</p>
                </div>
                <div className="bg-gray-100 dark:bg-slate-900/50 rounded-2xl p-4 flex flex-col gap-2 border-2 border-gray-200 dark:border-slate-800 shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="text-left overflow-hidden">
                      <p className="text-[9px] font-black text-gray-600 dark:text-slate-400 uppercase tracking-widest">Shop ID</p>
                      <p className="font-mono font-black text-primary text-sm tracking-tight truncate">{shop?.id}</p>
                    </div>
                    <button onClick={handleCopyId} className={`size-10 rounded-xl flex items-center justify-center transition-all shadow-sm shrink-0 active:scale-90 ${copySuccess ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-400 border-2 border-gray-300 dark:border-slate-700'}`}>
                      <span className="material-symbols-outlined text-sm font-black">{copySuccess ? 'check' : 'content_copy'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="bg-primary rounded-[2rem] p-6 text-white shadow-xl shadow-primary/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Daily Revenue</span>
                <span className="material-symbols-outlined opacity-70 font-black">bar_chart</span>
              </div>
              <p className="text-3xl font-black mb-1">₹{stats.revenueToday.toFixed(2)}</p>
              <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest">Real-time update</p>
            </div>
            {/* AI Optimization Tip Section */}
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 border-2 border-gray-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-sm font-black animate-pulse">auto_awesome</span>
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">AI Queue Assistant</span>
              </div>
              {isAnalyzing ? (
                <div className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ) : (
                <p className="text-xs font-bold text-gray-600 dark:text-slate-400 italic leading-relaxed animate-in fade-in">"{optimization || 'System ready to optimize your queue.'}"</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-12">
            <section className="space-y-6">
              <h3 className="text-xs font-black text-gray-900 dark:text-slate-400 uppercase tracking-[0.25em] ml-2 flex items-center gap-2">
                <span className="size-2 bg-primary rounded-full animate-pulse shadow-sm shadow-primary/50"></span>
                Active Queue
              </h3>
              {activeJobs.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-16 border-2 border-dashed border-gray-300 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                  <span className="material-symbols-outlined text-4xl text-gray-300 dark:text-slate-700 mb-4 font-black">print_disabled</span>
                  <p className="text-gray-500 dark:text-slate-600 font-black uppercase text-xs tracking-widest">Waiting for new requests...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeJobs.map(job => (
                    <div key={job.id} className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border-2 border-gray-100 dark:border-slate-700 flex items-center justify-between group hover:shadow-md transition-all animate-in slide-in-from-right-2">
                      <div className="flex items-center gap-5 overflow-hidden">
                        <div className="size-14 bg-gray-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl flex items-center justify-center text-gray-600 dark:text-slate-400 shrink-0">
                          <span className="material-symbols-outlined text-2xl font-black">description</span>
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-black text-gray-900 dark:text-white leading-tight truncate text-lg">{job.fileName}</h4>
                          <p className="text-xs text-gray-800 dark:text-slate-400 font-black uppercase tracking-wider truncate">{job.userName} • {job.pages} pgs x {job.copies}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {job.status === JobStatus.IN_QUEUE && (
                          <button onClick={() => onUpdateJobStatus(job.id, JobStatus.PRINTING)} className="h-11 px-6 bg-primary text-white rounded-xl font-black text-xs active:scale-95 transition-all shadow-lg shadow-primary/20">Start</button>
                        )}
                        {job.status === JobStatus.PRINTING && (
                          <button onClick={() => onUpdateJobStatus(job.id, JobStatus.READY)} className="h-11 px-6 bg-amber-600 text-white rounded-xl font-black text-xs active:scale-95 transition-all shadow-lg shadow-amber-500/20">Ready</button>
                        )}
                        {job.status === JobStatus.READY && (
                          <button onClick={() => onUpdateJobStatus(job.id, JobStatus.COMPLETED)} className="h-11 px-6 bg-emerald-600 text-white rounded-xl font-black text-xs active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20">
                            <span className="material-symbols-outlined text-sm font-black">check</span>
                            Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
            
            <section className="space-y-6">
              <h3 className="text-xs font-black text-gray-900 dark:text-slate-400 uppercase tracking-[0.25em] ml-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm font-black text-gray-500">history</span>
                Recent Activity
              </h3>
              {completedJobs.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-slate-800/30 rounded-3xl border-2 border-gray-100 dark:border-slate-800 shadow-sm">
                  <p className="text-xs font-black text-gray-500 dark:text-slate-600 uppercase tracking-widest">No history yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedJobs.slice(-5).map(job => (
                    <div key={job.id} className="bg-white dark:bg-slate-800/60 rounded-2xl p-4 border-2 border-gray-100 dark:border-slate-800 flex items-center justify-between group hover:bg-white dark:hover:bg-slate-800 transition-colors shadow-sm">
                      <div className="flex items-center gap-4 overflow-hidden">
                        <div className="size-10 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-sm font-black">check</span>
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-black text-gray-900 dark:text-white text-xs truncate">{job.fileName}</h4>
                        </div>
                      </div>
                      <p className="font-black text-gray-900 dark:text-white text-xs shrink-0 ml-4">₹{job.cost.toFixed(2)}</p>
                    </div>
                  )).reverse()}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};