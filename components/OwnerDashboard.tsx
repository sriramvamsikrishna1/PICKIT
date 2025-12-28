
import React, { useState, useEffect, useRef } from 'react';
import { ShopConfig, PrintJob, JobStatus, Stats } from '../types';
import { Logo } from './Logo';

interface OwnerDashboardProps {
  shop: ShopConfig | null;
  jobs: PrintJob[];
  stats: Stats;
  onUpdateJobStatus: (id: string, status: JobStatus) => void;
  onShopSetup: (config: ShopConfig) => void;
  onOpenShopSettings: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ shop, jobs, stats, onUpdateJobStatus, onShopSetup, onOpenShopSettings }) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const [isEditingRates, setIsEditingRates] = useState(false);
  const [rates, setRates] = useState(shop?.rates || { bw_single: 2, bw_double: 3, color_single: 5, color_double: 8 });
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

  const handleCopyId = () => {
    if (shop?.id) {
      navigator.clipboard.writeText(shop.id);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const saveRates = () => {
    if (shop) {
      const updatedShop = { ...shop, rates };
      onShopSetup(updatedShop);
      setIsEditingRates(false);
    }
  };

  const activeJobs = jobs.filter(j => j.status !== JobStatus.COMPLETED && j.status !== JobStatus.PENDING_PAYMENT);
  const completedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED);

  return (
    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900 h-full overflow-hidden">
      <header className="h-16 bg-white dark:bg-slate-800 border-b dark:border-slate-700 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <span className="material-symbols-outlined font-bold text-sm">storefront</span>
          </div>
          <h2 className="font-black text-slate-900 dark:text-white text-sm">Shop Management</h2>
        </div>
        <button onClick={() => setIsEditingRates(!isEditingRates)} className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-700 font-bold text-xs flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">payments</span> {isEditingRates ? "Close Pricing" : "Manage Pricing"}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-1 space-y-6">
            {isEditingRates ? (
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-700 animate-in fade-in">
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-6">💰 Print Rates (₹)</h3>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-[9px] font-black uppercase text-slate-400 mb-1 block">B/W Single Side</label>
                    <input type="number" value={rates.bw_single} onChange={e => setRates({...rates, bw_single: parseFloat(e.target.value)})} className="w-full h-11 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl px-4 font-bold" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase text-slate-400 mb-1 block">B/W Double Side</label>
                    <input type="number" value={rates.bw_double} onChange={e => setRates({...rates, bw_double: parseFloat(e.target.value)})} className="w-full h-11 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl px-4 font-bold" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase text-slate-400 mb-1 block">Color Single Side</label>
                    <input type="number" value={rates.color_single} onChange={e => setRates({...rates, color_single: parseFloat(e.target.value)})} className="w-full h-11 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl px-4 font-bold" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase text-slate-400 mb-1 block">Color Double Side</label>
                    <input type="number" value={rates.color_double} onChange={e => setRates({...rates, color_double: parseFloat(e.target.value)})} className="w-full h-11 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl px-4 font-bold" />
                  </div>
                </div>
                <button onClick={saveRates} className="w-full h-12 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20">Save Pricing</button>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-700 text-center">
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-6">🏪 Your Shop Profile</h3>
                <div className="bg-white p-3 rounded-2xl border-2 border-slate-50 inline-block mb-6 shadow-inner">
                  <canvas ref={qrCanvasRef}></canvas>
                </div>
                <div className="mb-6">
                  <p className="text-xl font-black text-slate-900 dark:text-white">{shop?.name}</p>
                  <p className="text-xs text-slate-500 font-medium line-clamp-2 px-4">{shop?.address}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 flex items-center justify-between border border-slate-100 dark:border-slate-800">
                  <div className="text-left">
                    <p className="text-[9px] font-black text-slate-400 uppercase">Shop ID</p>
                    <p className="font-mono font-black text-primary text-sm tracking-tight">{shop?.id}</p>
                  </div>
                  <button onClick={handleCopyId} className={`size-10 rounded-xl flex items-center justify-center transition-all ${copySuccess ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-100 dark:border-slate-700'}`}>
                    <span className="material-symbols-outlined text-sm">{copySuccess ? 'check' : 'content_copy'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="bg-primary rounded-[2rem] p-6 text-white shadow-xl shadow-primary/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Daily Revenue</span>
                <span className="material-symbols-outlined opacity-60">bar_chart</span>
              </div>
              <p className="text-3xl font-black mb-1">₹{stats.revenueToday.toFixed(2)}</p>
              <p className="text-[10px] font-bold opacity-60">Updated just now</p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-12">
            <section className="space-y-6">
              <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                <span className="size-2 bg-primary rounded-full animate-pulse"></span>
                Active Queue
              </h3>
              {activeJobs.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-16 border-2 border-dashed border-slate-100 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                  <span className="material-symbols-outlined text-4xl text-slate-200 mb-4">print_disabled</span>
                  <p className="text-slate-400 font-bold">Waiting for new requests...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeJobs.map(job => (
                    <div key={job.id} className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between group hover:shadow-md transition-all">
                      <div className="flex items-center gap-5">
                        <div className="size-14 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400 shrink-0">
                          <span className="material-symbols-outlined text-2xl">description</span>
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-black text-slate-900 dark:text-white leading-tight truncate">{job.fileName}</h4>
                          <p className="text-xs text-slate-500 font-medium">{job.userName} • {job.pages} pgs x {job.copies} copies ({job.printSide})</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {job.status === JobStatus.IN_QUEUE && (
                          <button onClick={() => onUpdateJobStatus(job.id, JobStatus.PRINTING)} className="h-11 px-6 bg-primary text-white rounded-xl font-bold text-xs active:scale-95 transition-all">Start Print</button>
                        )}
                        {job.status === JobStatus.PRINTING && (
                          <button onClick={() => onUpdateJobStatus(job.id, JobStatus.READY)} className="h-11 px-6 bg-amber-500 text-white rounded-xl font-bold text-xs active:scale-95 transition-all">Mark Ready</button>
                        )}
                        {job.status === JobStatus.READY && (
                          <button onClick={() => onUpdateJobStatus(job.id, JobStatus.COMPLETED)} className="h-11 px-6 bg-emerald-500 text-white rounded-xl font-bold text-xs active:scale-95 transition-all flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">check_circle</span>
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-6">
              <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">history</span>
                Job History
              </h3>
              {completedJobs.length === 0 ? (
                <div className="p-8 text-center bg-slate-100/50 dark:bg-slate-800/30 rounded-3xl border border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No completed jobs yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedJobs.map(job => (
                    <div key={job.id} className="bg-white/60 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex items-center justify-between group hover:bg-white dark:hover:bg-slate-800 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="size-10 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-sm">check</span>
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-bold text-slate-700 dark:text-slate-200 text-xs truncate max-w-[150px]">{job.fileName}</h4>
                          <p className="text-[10px] text-slate-400 font-medium">Customer: {job.userName} • {new Date(job.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-black text-slate-900 dark:text-white text-xs">₹{job.cost.toFixed(2)}</p>
                        <p className="text-[9px] font-black text-emerald-500 uppercase">Paid & Delivered</p>
                      </div>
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
