
import React, { useState, useEffect, useRef } from 'react';
import { PrintJob, ShopConfig, JobStatus, UserProfile } from '../types';
import { analyzePrintQuality } from '../services/geminiService';
import { CircularTimer } from './CircularTimer';
import { Html5Qrcode } from 'html5-qrcode';
import { Logo } from './Logo';

interface StudentDashboardProps {
  shop: ShopConfig | null;
  jobs: PrintJob[];
  onUpload: (job: PrintJob) => void;
  onPay: (jobId: string) => void;
  onConnectShop: (shop: ShopConfig | null) => void;
  view?: 'dashboard' | 'history';
  onViewChange?: (view: 'dashboard' | 'history') => void;
}

const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-slate-700 rounded-xl ${className}`}></div>
);

const UPI_APPS = [
  { 
    name: 'Google Pay', 
    id: 'gpay', 
    color: '#E8F0FE', 
    accent: '#4285F4',
    logo: 'https://www.vectorlogo.zone/logos/google_pay/google_pay-icon.svg' 
  },
  { 
    name: 'PhonePe', 
    id: 'phonepe', 
    color: '#F3E5F5', 
    accent: '#6739B7',
    logo: 'https://www.vectorlogo.zone/logos/phonepe/phonepe-icon.svg' 
  },
  { 
    name: 'Paytm', 
    id: 'paytm', 
    color: '#E1F5FE', 
    accent: '#00BAF2',
    logo: 'https://www.vectorlogo.zone/logos/paytm/paytm-icon.svg' 
  },
  { 
    name: 'BHIM UPI', 
    id: 'bhim', 
    color: '#FFF3E0', 
    accent: '#FF9933',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg' 
  },
];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
  shop, 
  jobs, 
  onUpload, 
  onPay, 
  onConnectShop, 
  view = 'dashboard', 
  onViewChange 
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadStep, setUploadStep] = useState<'none' | 'config'>('none');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [pendingJob, setPendingJob] = useState<PrintJob | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [logoErrors, setLogoErrors] = useState<Record<string, boolean>>({});
  
  const [copies, setCopies] = useState(1);
  const [printSide, setPrintSide] = useState<'single' | 'double'>('single');
  const [printType, setPrintType] = useState<'BW' | 'Color'>('BW');
  const [pagesCount, setPagesCount] = useState(0);

  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<'permission' | 'error' | 'insecure' | 'hardware' | null>(null);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualShopId, setManualShopId] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('pickit_user');
    if (saved) setUserProfile(JSON.parse(saved));
  }, []);

  useEffect(() => {
    let active = true;
    if (isScanning && !scanError && !showManualEntry) {
      const timer = setTimeout(async () => {
        const element = document.getElementById("qr-reader");
        if (element && active) {
          try {
            const html5QrCode = new Html5Qrcode("qr-reader");
            scannerRef.current = html5QrCode;
            await html5QrCode.start(
              { facingMode: "environment" },
              { fps: 10, qrbox: { width: 250, height: 250 } },
              (decodedText) => {
                stopScanner();
                connectToShopById(decodedText);
              },
              () => {}
            );
          } catch (err: any) {
            console.error("Scanner Error:", err);
            // MANDATORY: Handle camera hardware errors (NotFoundError, etc) by switching to manual entry
            if (err?.name === "NotFoundError" || err?.name === "NotReadableError" || err?.name === "OverconstrainedError") {
              setScanError('hardware');
              setShowManualEntry(true);
            } else if (err?.name === "NotAllowedError") {
              setScanError('permission');
              setShowManualEntry(true);
            } else {
              setScanError('error');
              setShowManualEntry(true);
            }
          }
        }
      }, 500);
      return () => { active = false; clearTimeout(timer); };
    }
  }, [isScanning, scanError, showManualEntry]);

  const connectToShopById = (id: string) => {
    const savedShops = JSON.parse(localStorage.getItem('pickit_all_shops') || '[]');
    let targetShop = savedShops.find((s: any) => s.id === id);
    
    if (!targetShop) {
      targetShop = {
        id: id,
        name: "Campus Print Hub",
        address: "Main Library, Level 1",
        isOnline: true,
        printers: 2,
        ppm: 15,
        maxCapacity: 500,
        openingTime: "08:00 AM",
        closingTime: "10:00 PM",
        rates: { bw_single: 2, bw_double: 3, color_single: 5, color_double: 8 },
        upiId: 'campusprint@upi'
      };
    }
    onConnectShop(targetShop);
    setIsScanning(false);
    setScanError(null);
  };

  const startScanner = () => {
    if (!window.isSecureContext) {
      setScanError('insecure');
      setIsScanning(true);
      setShowManualEntry(true);
      return;
    }
    setScanError(null);
    setShowManualEntry(false);
    setIsScanning(true);
  };

  const stopScanner = async () => {
    if (scannerRef.current?.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (e) {
        console.warn("Error stopping scanner", e);
      }
    }
    scannerRef.current = null;
    setIsScanning(false);
    setScanError(null);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualShopId.trim()) connectToShopById(manualShopId.trim());
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPagesCount(Math.ceil(Math.random() * 10) + 1);
      
      // Instant transition to config step
      setUploadStep('config');
      setIsAnalyzing(true);
      
      // Start analysis in background
      const reader = new FileReader();
      reader.onloadend = () => {
        analyzePrintQuality(reader.result as string)
          .then(analysis => {
            setAiAnalysis(analysis);
          })
          .catch(() => {
            setAiAnalysis("Analysis unavailable, file ready to print.");
          })
          .finally(() => {
            setIsAnalyzing(false);
          });
      };
      reader.readAsDataURL(file);
    }
  };

  const calculateCost = () => {
    if (!shop) return 0;
    const rateKey = `${printType.toLowerCase()}_${printSide}` as keyof typeof shop.rates;
    const rate = shop.rates[rateKey] || 0;
    return pagesCount * copies * rate;
  };

  const handlePaymentClick = (appId: string) => {
    if (!pendingJob || !shop) return;
    const ownerUpi = shop.upiId || (shop.upiPhone ? `${shop.upiPhone}@upi` : null);
    if (!ownerUpi) {
      alert("This shop has not configured their UPI details.");
      return;
    }
    onPay(pendingJob.id);
    setShowPayment(false);
  };

  const submitJob = () => {
    if (!selectedFile || !shop || !userProfile) return;
    const cost = calculateCost();
    const newJob: PrintJob = {
      id: Math.random().toString(36).substr(2, 9),
      fileName: selectedFile.name,
      fileSize: `${(selectedFile.size / 1024).toFixed(1)} KB`,
      userName: userProfile.name,
      userPhone: userProfile.phone,
      pages: pagesCount,
      copies: copies,
      type: printType as any,
      printSide: printSide,
      status: JobStatus.PENDING_PAYMENT,
      progress: 0,
      cost: cost,
      timestamp: Date.now(),
      shopId: shop.id
    };
    onUpload(newJob);
    setPendingJob(newJob);
    setShowPayment(true);
    setUploadStep('none');
  };

  const activeJob = jobs.find(j => j.status !== JobStatus.COMPLETED && j.status !== JobStatus.PENDING_PAYMENT);
  const finishedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED);

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-slate-900 relative h-full">
      <header className="p-6 bg-white dark:bg-slate-800 border-b border-gray-300 dark:border-slate-700 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo size="sm" />
          <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 mx-1"></div>
          <p className="text-[10px] font-black text-gray-900 dark:text-slate-500 uppercase tracking-widest truncate max-w-[100px]">
            {userProfile?.name?.split(' ')[0] || 'Guest'}
          </p>
        </div>
        {shop && (
          <div className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-800 rounded-full flex items-center gap-2 shadow-sm animate-in slide-in-from-right duration-200">
            <span className="size-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-[9px] font-black text-emerald-800 dark:text-emerald-400 uppercase truncate max-w-[70px]">{shop.name}</span>
          </div>
        )}
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-6 pb-28 custom-scrollbar">
        {isScanning && (
          <div className="fixed inset-0 z-[150] bg-slate-900 flex flex-col p-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-white font-bold">Connect to Shop</h2>
              <button onClick={stopScanner} className="size-10 rounded-full bg-white/10 flex items-center justify-center text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-center items-center w-full max-w-md mx-auto">
              {showManualEntry ? (
                <div className="space-y-6 text-center animate-in zoom-in duration-200 w-full px-4">
                  <div className="size-20 bg-white/10 rounded-full flex items-center justify-center text-white/50 mx-auto">
                    <span className="material-symbols-outlined text-4xl">keyboard</span>
                  </div>
                  <div className="space-y-2">
                    {/* USER-FRIENDLY MESSAGING AS PER SPEC */}
                    <h3 className="text-white text-lg font-bold">
                      {(scanError === 'hardware' || scanError === 'error') ? 'Camera not available on this device.' : 'Enter Shop ID'}
                    </h3>
                    <p className="text-slate-400 text-sm">You can still continue without scanning.</p>
                  </div>
                  <form onSubmit={handleManualSubmit} className="space-y-4 w-full">
                    <input 
                      autoFocus 
                      type="text" 
                      placeholder="e.g. PICKIT-A1B2" 
                      value={manualShopId} 
                      onChange={e => setManualShopId(e.target.value.toUpperCase())} 
                      className="w-full h-14 px-6 bg-white border-2 border-slate-200 rounded-2xl font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20" 
                    />
                    {/* PRIMARY CTA AS PER SPEC */}
                    <button type="submit" disabled={!manualShopId.trim()} className="w-full h-14 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 active:scale-95 transition-all">
                      [ Enter Shop ID Manually ]
                    </button>
                  </form>
                </div>
              ) : (
                <div id="qr-reader" className="bg-black rounded-3xl overflow-hidden border-2 border-primary/30 aspect-square w-full"></div>
              )}
            </div>
          </div>
        )}

        {view === 'history' ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Print History</h2>
              <button onClick={() => onViewChange?.('dashboard')} className="text-xs font-black text-primary uppercase active:scale-95">Back to App</button>
            </div>
            {finishedJobs.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="size-16 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-gray-400 mx-auto">
                  <span className="material-symbols-outlined text-3xl">history</span>
                </div>
                <p className="text-gray-500 dark:text-slate-400 font-bold">No past print requests found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {finishedJobs.map(job => (
                  <div key={job.id} className="bg-white dark:bg-slate-800 p-5 rounded-3xl border-2 border-gray-100 dark:border-slate-700 shadow-sm flex items-center justify-between animate-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-4">
                      <div className="size-10 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center">
                        <span className="material-symbols-outlined text-xl">check_circle</span>
                      </div>
                      <div>
                        <p className="font-black text-gray-900 dark:text-white text-sm truncate max-w-[150px]">{job.fileName}</p>
                        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">{new Date(job.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-gray-900 dark:text-white">₹{job.cost.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {!shop && !isScanning && (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 animate-in fade-in duration-300">
                <div className="size-24 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-gray-600 border-2 border-gray-300 dark:border-slate-700 shadow-soft">
                  <span className="material-symbols-outlined text-5xl">store_off</span>
                </div>
                <div className="space-y-2 px-6">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">Not connected.</h2>
                  <p className="text-gray-800 dark:text-slate-400 font-bold">Scan a shop QR to continue.</p>
                </div>
                <div className="w-full space-y-3 px-8">
                  <button onClick={startScanner} className="w-full h-14 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-primary/20 active:scale-95 transition-all">
                    <span className="material-symbols-outlined">photo_camera</span> Scan Shop QR
                  </button>
                  <button onClick={() => { startScanner(); setShowManualEntry(true); }} className="w-full h-14 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-300 rounded-2xl font-black border-2 border-gray-300 dark:border-slate-700 active:scale-95 transition-all hover:bg-gray-100 dark:hover:bg-slate-700 shadow-sm">
                    Enter Shop ID Manually
                  </button>
                </div>
              </div>
            )}

            {shop && !activeJob && uploadStep === 'none' && !isScanning && (
              <div className="space-y-8 animate-in slide-in-from-bottom duration-300">
                <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-xl border-2 border-gray-200 dark:border-slate-700 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-500 p-1.5 rounded-full">
                      <span className="material-symbols-outlined text-sm font-black">verified</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="size-16 bg-primary/10 text-primary rounded-[1.5rem] flex items-center justify-center shadow-inner">
                      <span className="material-symbols-outlined text-3xl font-black">storefront</span>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">{shop.name}</h3>
                      <div className="flex items-center justify-center gap-1.5 text-gray-900 dark:text-slate-400">
                        <span className="material-symbols-outlined text-sm font-bold text-primary">location_on</span>
                        <p className="text-xs font-black">{shop.address}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center py-6 text-center space-y-5">
                  <div className="size-20 bg-primary rounded-[2rem] flex items-center justify-center text-white shadow-lg shadow-primary/30 animate-pulse">
                    <span className="material-symbols-outlined text-4xl">upload_file</span>
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg font-black text-gray-900 dark:text-white">Ready to print?</h2>
                    <p className="text-xs font-black text-gray-700 dark:text-slate-400">Upload your PDF or images to get started.</p>
                  </div>
                  <label className="w-full max-w-xs h-16 bg-primary text-white rounded-2xl font-black flex items-center justify-center gap-3 cursor-pointer shadow-xl shadow-primary/20 active:scale-95 transition-all hover:bg-primary/90">
                    <span className="material-symbols-outlined font-black">add</span> 
                    Select Document
                    <input type="file" className="hidden" onChange={handleFileSelect} accept="image/*,application/pdf" />
                  </label>
                </div>
              </div>
            )}

            {uploadStep === 'config' && selectedFile && (
              <div className="space-y-6 animate-in slide-in-from-bottom duration-200">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-xl border-2 border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="size-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                      <span className="material-symbols-outlined">description</span>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h3 className="font-bold text-gray-900 dark:text-white truncate">{selectedFile.name}</h3>
                      <p className="text-[10px] font-black text-gray-700 dark:text-slate-400 uppercase tracking-wider">{pagesCount} Pages Detected</p>
                    </div>
                  </div>

                  <div className="space-y-6 mb-8">
                    {/* AI Analysis Skeleton Feedback */}
                    <div className="p-4 bg-primary/5 rounded-2xl border-2 border-primary/10 space-y-2">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest flex items-center gap-1">
                        <span className="material-symbols-outlined text-[10px] animate-pulse">auto_awesome</span>
                        AI Document Analysis
                      </p>
                      {isAnalyzing ? (
                        <div className="space-y-2">
                          <Skeleton className="h-3 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-gray-700 dark:text-slate-300 leading-relaxed italic animate-in fade-in">"{aiAnalysis || 'Analysis complete. Ready for printing.'}"</p>
                      )}
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-900 dark:text-slate-500 mb-2 block tracking-wider">Number of Copies</label>
                      <div className="flex items-center gap-4">
                        <button onClick={() => setCopies(Math.max(1, copies - 1))} className="size-12 rounded-xl bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-xl font-black text-gray-900 dark:text-white hover:bg-gray-300 transition-colors active:scale-95">-</button>
                        <input type="number" min="1" max="50" value={copies} onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) setCopies(Math.min(50, Math.max(1, val)));
                          else if (e.target.value === '') setCopies(1);
                        }} className="flex-1 h-12 bg-white dark:bg-slate-900 border-2 border-gray-400 dark:border-slate-700 rounded-xl text-center font-black text-gray-900 dark:text-white text-lg focus:ring-2 focus:ring-primary focus:outline-none" />
                        <button onClick={() => setCopies(Math.min(50, copies + 1))} className="size-12 rounded-xl bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-xl font-black text-gray-900 dark:text-white hover:bg-gray-300 transition-colors active:scale-95">+</button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-900 dark:text-slate-500 mb-2 block tracking-wider">Print Type</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setPrintType('BW')} className={`h-10 rounded-xl font-bold border-2 transition-all active:scale-95 text-xs ${printType === 'BW' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-300 dark:border-slate-700 text-gray-500 bg-white dark:bg-slate-900'}`}>B/W</button>
                          <button onClick={() => setPrintType('Color')} className={`h-10 rounded-xl font-bold border-2 transition-all active:scale-95 text-xs ${printType === 'Color' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-300 dark:border-slate-700 text-gray-500 bg-white dark:bg-slate-900'}`}>Color</button>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-900 dark:text-slate-500 mb-2 block tracking-wider">Side</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setPrintSide('single')} className={`h-10 rounded-xl font-bold border-2 transition-all active:scale-95 text-xs ${printSide === 'single' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-300 dark:border-slate-700 text-gray-500 bg-white dark:bg-slate-900'}`}>Single</button>
                          <button onClick={() => setPrintSide('double')} className={`h-10 rounded-xl font-bold border-2 transition-all active:scale-95 text-xs ${printSide === 'double' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-300 dark:border-slate-700 text-gray-500 bg-white dark:bg-slate-900'}`}>Double</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-900 text-white rounded-2xl mb-6 shadow-xl">
                    <div>
                      <p className="text-[9px] font-black uppercase opacity-60">Estimated Cost</p>
                      <p className="text-xl font-black">₹{calculateCost().toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-black uppercase opacity-60">ETA</p>
                      <p className="text-xl font-black">~{(pagesCount * copies / (shop?.ppm || 10)).toFixed(0)}m</p>
                    </div>
                  </div>

                  <button onClick={submitJob} disabled={!shop?.rates?.bw_single} className="w-full h-14 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 active:scale-95 transition-all">
                    Confirm & Proceed
                  </button>
                </div>
              </div>
            )}

            {activeJob && activeJob.status !== JobStatus.PENDING_PAYMENT && (
              <div className="animate-in fade-in duration-500">
                <CircularTimer minutes={activeJob.status === JobStatus.PRINTING ? 2 : 5} totalMinutes={10} />
                <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border-2 border-gray-200 dark:border-slate-700 text-center shadow-sm">
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">Queue Status</p>
                  <p className="font-bold text-gray-900 dark:text-white">
                    {activeJob.status === JobStatus.PRINTING ? 'Printing in Progress' : 'In Queue'}
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {showPayment && pendingJob && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowPayment(false)}></div>
          <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-t-[2.5rem] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="w-12 h-1.5 bg-gray-300 dark:bg-slate-700 rounded-full mx-auto mb-8"></div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Choose App</h3>
                <p className="text-gray-800 dark:text-slate-400 text-xs font-bold">Verify your payment to start printing</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">Total Payable</p>
                <p className="text-2xl font-black text-primary">₹{pendingJob.cost.toFixed(2)}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-10">
              {UPI_APPS.map(app => (
                <button key={app.id} onClick={() => handlePaymentClick(app.id)} className="flex flex-col items-center justify-center gap-4 p-6 rounded-[2rem] border-2 border-gray-200 dark:border-slate-700 transition-all active:scale-95 group overflow-hidden relative shadow-sm" style={{ backgroundColor: app.color }}>
                  <div className="size-16 rounded-2xl bg-white p-3 shadow-md flex items-center justify-center transition-transform group-hover:scale-105">
                    {!logoErrors[app.id] ? (
                      <img src={app.logo} alt={app.name} className="w-full h-full object-contain" onError={() => setLogoErrors(prev => ({ ...prev, [app.id]: true }))} />
                    ) : (
                      <span className="material-symbols-outlined text-gray-400">account_balance_wallet</span>
                    )}
                  </div>
                  <span className="font-black text-gray-900 text-[10px] uppercase tracking-wider">{app.name}</span>
                </button>
              ))}
            </div>

            <div className="p-6 bg-gray-900 dark:bg-slate-700 rounded-3xl flex items-center justify-between text-white border border-white/10 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="size-10 bg-white/10 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary font-black">lock</span>
                </div>
                <div>
                  <p className="text-xs font-black leading-none mb-1">Secure Payment</p>
                  <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest">Linked to {shop?.upiId || 'Owner UPI'}</p>
                </div>
              </div>
              <span className="material-symbols-outlined opacity-30 text-4xl">verified_user</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
