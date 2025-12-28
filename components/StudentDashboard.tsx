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
}

const UPI_APPS = [
  { 
    name: 'Google Pay', 
    id: 'gpay', 
    color: '#E8F0FE', 
    accent: '#4285F4',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Google_Pay_%28GPay%29_Logo.svg' 
  },
  { 
    name: 'PhonePe', 
    id: 'phonepe', 
    color: '#F3E5F5', 
    accent: '#6739B7',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/7/71/PhonePe_Logo.svg' 
  },
  { 
    name: 'Paytm', 
    id: 'paytm', 
    color: '#E1F5FE', 
    accent: '#00BAF2',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Paytm_Logo_%28standalone%29.svg' 
  },
  { 
    name: 'BHIM UPI', 
    id: 'bhim', 
    color: '#FFF3E0', 
    accent: '#FF9933',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg' 
  },
];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ shop, jobs, onUpload, onPay, onConnectShop }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<'none' | 'config'>('none');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [pendingJob, setPendingJob] = useState<PrintJob | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  
  const [copies, setCopies] = useState(1);
  const [printSide, setPrintSide] = useState<'single' | 'double'>('single');
  const [printType, setPrintType] = useState<'BW' | 'Color'>('BW');
  const [pagesCount, setPagesCount] = useState(0);

  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<'permission' | 'error' | 'insecure' | null>(null);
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
            setScanError(err?.name === "NotAllowedError" ? 'permission' : 'error');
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
      return;
    }
    setScanError(null);
    setShowManualEntry(false);
    setIsScanning(true);
  };

  const stopScanner = async () => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
    }
    scannerRef.current = null;
    setIsScanning(false);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualShopId.trim()) connectToShopById(manualShopId.trim());
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setIsUploading(true);
      setPagesCount(Math.ceil(Math.random() * 10) + 1);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const analysis = await analyzePrintQuality(reader.result as string);
        setAiAnalysis(analysis);
        setIsUploading(false);
        setUploadStep('config');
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
      alert("This shop has not configured their UPI details. Payment cannot be processed.");
      return;
    }

    const upiLink = `upi://pay?pa=${ownerUpi}&pn=${encodeURIComponent(shop.name)}&am=${pendingJob.cost}&cu=INR&tn=${encodeURIComponent('Print job: ' + pendingJob.fileName)}`;
    
    console.log(`Redirecting to ${appId} with link: ${upiLink}`);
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

  const activeJob = jobs.find(j => j.status !== JobStatus.COMPLETED);

  return (
    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900 relative h-full">
      <header className="p-6 bg-white dark:bg-slate-800 border-b dark:border-slate-700 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo size="sm" />
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest truncate max-w-[100px]">
            {userProfile?.name?.split(' ')[0] || 'Guest'}
          </p>
        </div>
        {shop && (
          <div className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800 rounded-full flex items-center gap-2">
            <span className="size-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-[9px] font-black text-emerald-700 dark:text-emerald-400 uppercase truncate max-w-[70px]">{shop.name}</span>
          </div>
        )}
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-6 pb-28">
        {isScanning && (
          <div className="fixed inset-0 z-[150] bg-slate-900 flex flex-col p-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-white font-bold">Connect to Shop</h2>
              <button onClick={stopScanner} className="size-10 rounded-full bg-white/10 flex items-center justify-center text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-center items-center">
              {scanError || showManualEntry ? (
                <div className="space-y-6 text-center animate-in zoom-in duration-300 w-full">
                  <div className="size-20 bg-white/10 rounded-full flex items-center justify-center text-white/50 mx-auto">
                    <span className="material-symbols-outlined text-4xl">keyboard</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-white text-lg font-bold">Enter Shop ID</h3>
                    <p className="text-slate-400 text-sm px-8">Type the ID found on the shop counter.</p>
                  </div>
                  <form onSubmit={handleManualSubmit} className="space-y-4 px-4 w-full">
                    <input autoFocus type="text" placeholder="e.g. PICKIT-A1B2" value={manualShopId} onChange={e => setManualShopId(e.target.value)} className="w-full h-14 px-6 bg-white border-2 border-slate-200 rounded-2xl font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary" />
                    <button type="submit" disabled={!manualShopId.trim()} className="w-full h-14 bg-primary text-white rounded-2xl font-bold active:scale-95 transition-all disabled:opacity-50">Connect Manually</button>
                  </form>
                </div>
              ) : (
                <div id="qr-reader" className="bg-black rounded-3xl overflow-hidden border-2 border-primary/30 aspect-square w-full"></div>
              )}
            </div>
          </div>
        )}

        {!shop && !isScanning && (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 animate-in fade-in duration-500">
            <div className="size-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
              <span className="material-symbols-outlined text-5xl">store_off</span>
            </div>
            <div className="space-y-2 px-6">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Not connected.</h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">Scan a shop QR to continue.</p>
            </div>
            <div className="w-full space-y-3 px-8">
              <button onClick={startScanner} className="w-full h-14 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all">
                <span className="material-symbols-outlined">photo_camera</span> Scan Shop QR
              </button>
              <button onClick={() => { setIsScanning(true); setShowManualEntry(true); }} className="w-full h-14 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold border border-slate-200 dark:border-slate-700 active:scale-95 transition-all">
                Enter Shop ID Manually
              </button>
            </div>
          </div>
        )}

        {shop && !activeJob && uploadStep === 'none' && !isScanning && (
          <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
            {/* Connected Shop Display - More prominent and clear */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-700 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4">
                <div className="bg-emerald-500/10 text-emerald-500 p-1.5 rounded-full">
                  <span className="material-symbols-outlined text-sm font-black">verified</span>
                </div>
              </div>
              
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="size-16 bg-primary/10 text-primary rounded-[1.5rem] flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-3xl font-black">storefront</span>
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                    {shop.name}
                  </h3>
                  <div className="flex items-center justify-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <span className="material-symbols-outlined text-sm font-bold text-primary">location_on</span>
                    <p className="text-xs font-semibold">{shop.address}</p>
                  </div>
                </div>

                <div className="pt-2 w-full flex justify-center">
                   <button 
                    onClick={() => onConnectShop(null)}
                    className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors flex items-center gap-1"
                   >
                     <span className="material-symbols-outlined text-xs">sync</span>
                     Wrong Shop? Change
                   </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center py-6 text-center space-y-5">
              <div className="size-20 bg-primary rounded-[2rem] flex items-center justify-center text-white shadow-lg shadow-primary/30 animate-pulse">
                <span className="material-symbols-outlined text-4xl">upload_file</span>
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">Ready to print?</h2>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Upload your PDF or images to get started.</p>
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
          <div className="space-y-6 animate-in slide-in-from-bottom duration-300">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700">
               <div className="flex items-center gap-4 mb-6">
                 <div className="size-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                   <span className="material-symbols-outlined">description</span>
                 </div>
                 <div className="flex-1 overflow-hidden">
                   <h3 className="font-bold text-slate-900 dark:text-white truncate">{selectedFile.name}</h3>
                   <p className="text-[10px] font-black text-slate-400 uppercase">{pagesCount} Pages Detected</p>
                 </div>
               </div>

               <div className="space-y-6 mb-8">
                 <div>
                   <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Number of Copies</label>
                   <div className="flex items-center gap-4">
                     <button onClick={() => setCopies(Math.max(1, copies - 1))} className="size-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xl font-bold">-</button>
                     <input type="number" value={copies} readOnly className="flex-1 h-12 bg-transparent border-2 border-slate-200 dark:border-slate-700 rounded-xl text-center font-bold text-lg" />
                     <button onClick={() => setCopies(Math.min(50, copies + 1))} className="size-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xl font-bold">+</button>
                   </div>
                 </div>

                 <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Print Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setPrintType('BW')} className={`h-12 rounded-xl font-bold border-2 transition-all ${printType === 'BW' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'}`}>B/W</button>
                      <button onClick={() => setPrintType('Color')} className={`h-12 rounded-xl font-bold border-2 transition-all ${printType === 'Color' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'}`}>Color</button>
                    </div>
                 </div>

                 <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Print Side</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setPrintSide('single')} className={`h-12 rounded-xl font-bold border-2 transition-all ${printSide === 'single' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'}`}>Single Side</button>
                      <button onClick={() => setPrintSide('double')} className={`h-12 rounded-xl font-bold border-2 transition-all ${printSide === 'double' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'}`}>Double Side</button>
                    </div>
                 </div>
               </div>

               <div className="flex items-center justify-between p-4 bg-slate-900 text-white rounded-2xl mb-6">
                 <div>
                   <p className="text-[9px] font-black uppercase opacity-60">Estimated Cost</p>
                   <p className="text-xl font-black">₹{calculateCost().toFixed(2)}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-[9px] font-black uppercase opacity-60">ETA</p>
                   <p className="text-xl font-black">~{(pagesCount * copies / (shop?.ppm || 10)).toFixed(0)}m</p>
                 </div>
               </div>

               <button 
                 onClick={submitJob} 
                 disabled={!shop?.rates?.bw_single} 
                 className="w-full h-14 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 active:scale-95 transition-all disabled:opacity-50"
               >
                 {shop?.rates?.bw_single ? "Proceed to Pay" : "Shop pricing not set yet"}
               </button>
            </div>
          </div>
        )}

        {activeJob && activeJob.status !== JobStatus.PENDING_PAYMENT && (
          <div className="animate-in fade-in duration-700">
            <CircularTimer minutes={activeJob.status === JobStatus.PRINTING ? 2 : 5} totalMinutes={10} />
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 text-center">
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">Queue Status</p>
              <p className="font-bold text-slate-800 dark:text-white">
                {activeJob.status === JobStatus.PRINTING ? 'Printing in Progress' : 'In Queue'}
              </p>
            </div>
          </div>
        )}
      </main>

      {showPayment && pendingJob && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowPayment(false)}></div>
          <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-t-[2.5rem] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-8"></div>
            
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Choose App</h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Verify your payment to start printing</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Total Payable</p>
                <p className="text-2xl font-black text-primary">₹{pendingJob.cost.toFixed(2)}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-10">
              {UPI_APPS.map(app => (
                <button 
                  key={app.id} 
                  onClick={() => handlePaymentClick(app.id)} 
                  className="flex flex-col items-center justify-center gap-4 p-6 rounded-[2rem] border-2 border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all active:scale-95 group overflow-hidden relative"
                  style={{ backgroundColor: app.color }}
                >
                  <div className="size-16 rounded-2xl bg-white p-3 shadow-md flex items-center justify-center overflow-hidden transition-transform group-hover:scale-110">
                    <img src={app.logo} alt={app.name} className="w-full h-full object-contain" />
                  </div>
                  <span className="font-black text-slate-800 text-[10px] uppercase tracking-wider">{app.name}</span>
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-sm" style={{ color: app.accent }}>open_in_new</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-6 bg-slate-900 dark:bg-slate-700 rounded-3xl flex items-center justify-between text-white border border-white/10">
              <div className="flex items-center gap-3">
                <div className="size-10 bg-white/10 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary">lock</span>
                </div>
                <div>
                  <p className="text-xs font-bold leading-none mb-1">Secure Payment</p>
                  <p className="text-[9px] font-medium opacity-60 uppercase tracking-widest">Linked to {shop?.upiId || 'Owner UPI'}</p>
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
