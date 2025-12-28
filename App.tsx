import React, { useState, useEffect } from 'react';
import { StudentDashboard } from './components/StudentDashboard';
import { OwnerDashboard } from './components/OwnerDashboard';
import { Onboarding } from './components/Onboarding';
import { PolicyOverlay, HelpContent, RefundContent, PrivacyPolicyContent } from './components/PolicyOverlays';
import { UserRole, PrintJob, ShopConfig, JobStatus, UserProfile, Stats } from './types';
import { Logo } from './components/Logo';

const App: React.FC = () => {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [role, setRole] = useState<UserRole>('student');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [shop, setShop] = useState<ShopConfig | null>(null);
  const [jobs, setJobs] = useState<PrintJob[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<'none' | 'help' | 'privacy' | 'refund'>('none');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [alertToast, setAlertToast] = useState<string | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('pickit_user');
    const savedShop = localStorage.getItem('pickit_shop');
    const savedDarkMode = localStorage.getItem('pickit_darkmode');
    
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUserProfile(parsedUser);
      setRole(parsedUser.role);
      setIsOnboarded(true);

      // Core Rule: Students must never be auto-connected at login.
      // Owners however are bound to their own shop.
      if (savedShop && parsedUser.role === 'owner') {
        setShop(JSON.parse(savedShop));
      }
    }
    
    if (savedDarkMode === 'true') setIsDarkMode(true);
  }, []);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('pickit_darkmode', String(isDarkMode));
  }, [isDarkMode]);

  const handleOnboardingComplete = (profile: UserProfile, shopConfig?: ShopConfig) => {
    setUserProfile(profile);
    setRole(profile.role);
    localStorage.setItem('pickit_user', JSON.stringify(profile));
    
    // For Owners, save shop. For students, shop remains null.
    if (shopConfig) {
      setShop(shopConfig);
      localStorage.setItem('pickit_shop', JSON.stringify(shopConfig));
    } else {
      setShop(null);
    }
    setIsOnboarded(true);
  };

  const handleUpload = (job: PrintJob) => setJobs(prev => [...prev, job]);

  const handlePayment = (jobId: string) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: JobStatus.IN_QUEUE } : j));
    setAlertToast("Payment Received. Job in Queue.");
    setTimeout(() => setAlertToast(null), 4000);
  };

  const handleUpdateStatus = (jobId: string, status: JobStatus) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status } : j));
    if (status === JobStatus.READY) {
      setAlertToast("Your print is READY for pickup!");
      setTimeout(() => setAlertToast(null), 4000);
    }
  };

  const handleConnectShop = (scannedShop: ShopConfig | null) => {
    if (!scannedShop) {
      setShop(null);
      return;
    }

    if (shop && shop.id !== scannedShop.id && jobs.some(j => j.status !== JobStatus.COMPLETED)) {
      if (!confirm("Connecting to a new shop will clear your current printing session. Proceed?")) {
        return;
      }
      setJobs([]); // Clear session
    }
    
    setShop(scannedShop);
    // Students only save for the current session or intentional revisit.
    // The auto-load is blocked in the initial useEffect for students.
    localStorage.setItem('pickit_shop', JSON.stringify(scannedShop));
  };

  const derivedStats: Stats = {
    printersActive: shop ? shop.printers : 0,
    totalPrinters: shop ? shop.printers : 0,
    jobsInQueue: jobs.filter(j => j.status === JobStatus.IN_QUEUE || j.status === JobStatus.WAITING).length,
    estimatedWaitMinutes: jobs.filter(j => j.status === JobStatus.IN_QUEUE).reduce((acc, j) => acc + (j.pages / (shop?.ppm || 10)), 0),
    revenueToday: jobs.filter(j => j.status === JobStatus.READY || j.status === JobStatus.COMPLETED).reduce((acc, j) => acc + j.cost, 0)
  };

  const toggleRole = () => {
    const newRole: UserRole = role === 'student' ? 'owner' : 'student';
    setRole(newRole);
    if (userProfile) {
      const updated: UserProfile = { ...userProfile, role: newRole };
      setUserProfile(updated);
      localStorage.setItem('pickit_user', JSON.stringify(updated));
    }
    // Reset shop when switching to student to ensure fresh connection flow
    if (newRole === 'student') setShop(null);
    setIsMenuOpen(false);
  };

  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  if (!isOnboarded) return <Onboarding onComplete={handleOnboardingComplete} />;

  const menuSectionHeaderClass = "text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-[0.2em] px-4 mb-3 mt-8";
  const menuItemClass = "w-full flex items-center gap-4 p-4 rounded-3xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group text-left";
  const menuItemIconClass = "size-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors";
  const menuItemTextClass = "font-bold text-slate-600 dark:text-slate-300 flex-1";

  return (
    <div className={`min-h-screen font-sans flex items-center justify-center p-4 lg:p-12 transition-colors duration-500 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-100'}`}>
      
      {alertToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] w-full max-w-sm px-6 animate-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10">
            <span className="material-symbols-outlined text-primary">notifications_active</span>
            <p className="text-xs font-bold">{alertToast}</p>
          </div>
        </div>
      )}

      <div className="w-full max-w-7xl h-[850px] flex gap-12 items-center justify-center relative">
        <div className={`relative w-[375px] h-[812px] shrink-0 bg-white dark:bg-slate-800 rounded-[4rem] shadow-2xl border-[12px] border-slate-900 overflow-hidden flex flex-col transition-all duration-500 transform ${role === 'owner' ? 'scale-90 opacity-40 blur-[2px] pointer-events-none' : 'scale-100 opacity-100'}`}>
          <StudentDashboard shop={shop} jobs={jobs} onUpload={handleUpload} onPay={handlePayment} onConnectShop={handleConnectShop} />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150px] h-[34px] bg-slate-900 rounded-b-[2rem] z-[100] flex items-end justify-center pb-2"><div className="w-10 h-1 bg-slate-800 rounded-full"></div></div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[120px] h-[4px] bg-slate-200 dark:bg-slate-700 rounded-full z-[100]"></div>
        </div>

        <div className={`flex-1 h-[812px] bg-white dark:bg-slate-800 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-700 transition-all duration-500 flex flex-col transform ${role === 'student' ? 'scale-95 opacity-30 blur-[4px] pointer-events-none' : 'scale-100 opacity-100'}`}>
          <OwnerDashboard shop={shop} jobs={jobs} stats={derivedStats} onUpdateJobStatus={handleUpdateStatus} onShopSetup={handleOnboardingComplete as any} onOpenShopSettings={() => {}} />
        </div>

        <button onClick={() => setIsMenuOpen(true)} className="fixed top-8 right-8 size-14 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all z-[120] border border-slate-200 dark:border-slate-700">
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[150] flex justify-end animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsMenuOpen(false)}></div>
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-800 h-full shadow-2xl p-8 flex flex-col animate-in slide-in-from-right duration-300 overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-8">
              <Logo size="sm" />
              <button onClick={() => setIsMenuOpen(false)} className="size-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
                <span className="material-symbols-outlined text-slate-400">close</span>
              </button>
            </div>

            <nav className="flex-1">
              <h3 className={menuSectionHeaderClass}>Account</h3>
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 mb-6">
                <p className="font-black text-slate-900 dark:text-white text-sm">{userProfile?.name}</p>
                <p className="text-xs text-slate-500 truncate">{userProfile?.email}</p>
              </div>

              <button onClick={toggleRole} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined">cached</span></div>
                <span className={menuItemTextClass}>Switch to {role === 'student' ? 'Shop Owner' : 'Student View'}</span>
              </button>

              <h3 className={menuSectionHeaderClass}>Appearance</h3>
              <button onClick={() => setIsDarkMode(!isDarkMode)} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span></div>
                <span className={menuItemTextClass}>{isDarkMode ? 'Light' : 'Dark'} Mode</span>
              </button>

              <h3 className={menuSectionHeaderClass}>Help & Policies</h3>
              <button onClick={() => { setActiveOverlay('help'); setIsMenuOpen(false); }} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined">help_center</span></div>
                <span className={menuItemTextClass}>Help Center</span>
              </button>
              <button onClick={() => { setActiveOverlay('refund'); setIsMenuOpen(false); }} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined">description</span></div>
                <span className={menuItemTextClass}>Refund Policy</span>
              </button>
              <button onClick={() => { setActiveOverlay('privacy'); setIsMenuOpen(false); }} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined">security</span></div>
                <span className={menuItemTextClass}>Privacy Policy</span>
              </button>

              <div className="mt-auto pt-8">
                <button onClick={logout} className={menuItemClass + " text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10"}>
                  <div className={menuItemIconClass + " text-red-500 bg-red-50 dark:bg-red-900/20"}><span className="material-symbols-outlined">logout</span></div>
                  <span className="font-bold flex-1">Logout Session</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}

      <PolicyOverlay isOpen={activeOverlay === 'help'} onClose={() => setActiveOverlay('none')} title="Help Center">
        <HelpContent />
      </PolicyOverlay>
      <PolicyOverlay isOpen={activeOverlay === 'refund'} onClose={() => setActiveOverlay('none')} title="Refund Policy">
        <RefundContent />
      </PolicyOverlay>
      <PolicyOverlay isOpen={activeOverlay === 'privacy'} onClose={() => setActiveOverlay('none')} title="Privacy Policy">
        <PrivacyPolicyContent />
      </PolicyOverlay>
    </div>
  );
};

export default App;