import React, { useState, useEffect } from 'react';
import { StudentDashboard } from './components/StudentDashboard';
import { OwnerDashboard } from './components/OwnerDashboard';
import { Onboarding } from './components/Onboarding';
import { PolicyOverlay, HelpContent, RefundContent, PrivacyPolicyContent, ProfileContent } from './components/PolicyOverlays';
import { UserRole, PrintJob, ShopConfig, JobStatus, UserProfile, Stats } from './types';
import { Logo } from './components/Logo';

const App: React.FC = () => {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [role, setRole] = useState<UserRole>('student');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [shop, setShop] = useState<ShopConfig | null>(null);
  const [jobs, setJobs] = useState<PrintJob[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<'none' | 'help' | 'privacy' | 'refund' | 'profile'>('none');
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('pickit_darkmode');
    return saved === 'true';
  });

  const [alertToast, setAlertToast] = useState<string | null>(null);
  const [studentSubView, setStudentSubView] = useState<'dashboard' | 'history'>('dashboard');

  useEffect(() => {
    const savedUser = localStorage.getItem('pickit_user');
    const savedShop = localStorage.getItem('pickit_shop');
    
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUserProfile(parsedUser);
      setRole(parsedUser.role);
      setIsOnboarded(true);

      if (savedShop) {
        setShop(JSON.parse(savedShop));
      }
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('pickit_darkmode', String(isDarkMode));
  }, [isDarkMode]);

  const handleOnboardingComplete = (profile: UserProfile, shopConfig?: ShopConfig) => {
    setUserProfile(profile);
    setRole(profile.role);
    localStorage.setItem('pickit_user', JSON.stringify(profile));
    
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
      localStorage.removeItem('pickit_shop');
      return;
    }

    if (shop && shop.id !== scannedShop.id && jobs.some(j => j.status !== JobStatus.COMPLETED && j.status !== JobStatus.PENDING_PAYMENT)) {
      if (!confirm("Connecting to a new shop will clear your current session. Proceed?")) {
        return;
      }
      setJobs([]); 
    }
    
    setShop(scannedShop);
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
    // Instant role switching
    const newRole: UserRole = role === 'student' ? 'owner' : 'student';
    setRole(newRole);
    setIsMenuOpen(false);
    
    // Persist in background
    if (userProfile) {
      const updated: UserProfile = { ...userProfile, role: newRole };
      setUserProfile(updated);
      setTimeout(() => {
        localStorage.setItem('pickit_user', JSON.stringify(updated));
      }, 0);
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  if (!isOnboarded) return <Onboarding onComplete={handleOnboardingComplete} />;

  const menuSectionHeaderClass = "text-[10px] font-black uppercase text-gray-500 dark:text-slate-500 tracking-[0.2em] px-4 mb-3 mt-8";
  const menuItemClass = "w-full flex items-center gap-4 p-4 rounded-3xl hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-all group text-left active:scale-95";
  const menuItemIconClass = "size-10 bg-gray-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-gray-500 dark:text-slate-400 group-hover:text-primary transition-colors border border-gray-200 dark:border-transparent";
  const menuItemTextClass = "font-black text-gray-900 dark:text-slate-300 flex-1 text-sm";

  return (
    <div className={`w-full min-h-screen font-sans flex flex-col transition-colors duration-500 ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}>
      
      {alertToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[250] w-full max-w-sm px-6 animate-in slide-in-from-top-4 duration-300">
          <div className="bg-gray-900 dark:bg-slate-800 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/20">
            <span className="material-symbols-outlined text-primary font-black">notifications_active</span>
            <p className="text-xs font-black uppercase tracking-wider">{alertToast}</p>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col w-full relative">
        {role === 'student' ? (
          <StudentDashboard 
            shop={shop} 
            jobs={jobs} 
            onUpload={handleUpload} 
            onPay={handlePayment} 
            onConnectShop={handleConnectShop} 
            view={studentSubView}
            onViewChange={setStudentSubView}
          />
        ) : (
          <OwnerDashboard 
            shop={shop} 
            jobs={jobs} 
            stats={derivedStats} 
            onUpdateJobStatus={handleUpdateStatus} 
            onShopSetup={handleOnboardingComplete as any} 
            onOpenShopSettings={() => {}} 
          />
        )}

        <button 
          onClick={() => setIsMenuOpen(true)} 
          className="fixed top-6 right-6 size-12 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-2xl flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all z-[120] border border-gray-100 dark:border-slate-700"
          aria-label="Open Menu"
        >
          <span className="material-symbols-outlined font-black">menu</span>
        </button>
      </div>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsMenuOpen(false)}></div>
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-800 h-full shadow-2xl p-8 flex flex-col animate-in slide-in-from-right duration-200 overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-8">
              <Logo size="sm" />
              <button onClick={() => setIsMenuOpen(false)} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                <span className="material-symbols-outlined text-gray-500 font-black">close</span>
              </button>
            </div>

            <nav className="flex-1">
              <h3 className={menuSectionHeaderClass}>Profile</h3>
              <button onClick={() => { setActiveOverlay('profile'); setIsMenuOpen(false); }} className="w-full text-left active:scale-[0.98] transition-transform">
                <div className="p-5 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border-2 border-gray-100 dark:border-slate-800 mb-6 shadow-inner flex items-center gap-4 group hover:border-primary transition-all">
                  <div className="size-12 bg-white dark:bg-slate-800 rounded-full border-2 border-gray-200 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                    <span className="material-symbols-outlined text-gray-400">person</span>
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-black text-gray-900 dark:text-white text-base leading-tight truncate">{userProfile?.name}</p>
                    <p className="text-[10px] text-primary font-black uppercase tracking-wider mt-1">View Full Profile</p>
                  </div>
                </div>
              </button>

              <h3 className={menuSectionHeaderClass}>Main Navigation</h3>
              {role === 'student' ? (
                <>
                  <button onClick={() => { setStudentSubView('dashboard'); setIsMenuOpen(false); }} className={menuItemClass}>
                    <div className={menuItemIconClass}><span className="material-symbols-outlined font-black">dashboard</span></div>
                    <span className={menuItemTextClass}>Dashboard</span>
                  </button>
                  <button onClick={() => { setStudentSubView('history'); setIsMenuOpen(false); }} className={menuItemClass}>
                    <div className={menuItemIconClass}><span className="material-symbols-outlined font-black">history</span></div>
                    <span className={menuItemTextClass}>My Print Requests</span>
                  </button>
                </>
              ) : (
                <button onClick={() => setIsMenuOpen(false)} className={menuItemClass}>
                  <div className={menuItemIconClass}><span className="material-symbols-outlined font-black">storefront</span></div>
                  <span className={menuItemTextClass}>Shop Management</span>
                </button>
              )}

              <h3 className={menuSectionHeaderClass}>Roles & Appearance</h3>
              <button onClick={toggleRole} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined font-black">cached</span></div>
                <span className={menuItemTextClass}>Switch to {role === 'student' ? 'Shop Owner' : 'Student View'}</span>
              </button>
              <button onClick={() => setIsDarkMode(!isDarkMode)} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined font-black">{isDarkMode ? 'light_mode' : 'dark_mode'}</span></div>
                <span className={menuItemTextClass}>{isDarkMode ? 'Light' : 'Dark'} Mode</span>
              </button>

              <h3 className={menuSectionHeaderClass}>Support & Policies</h3>
              <button onClick={() => { setActiveOverlay('help'); setIsMenuOpen(false); }} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined font-black">help_center</span></div>
                <span className={menuItemTextClass}>Help Center</span>
              </button>
              <button onClick={() => { setActiveOverlay('refund'); setIsMenuOpen(false); }} className={menuItemClass}>
                <div className={menuItemIconClass}><span className="material-symbols-outlined font-black">description</span></div>
                <span className={menuItemTextClass}>Refund Policy</span>
              </button>

              <div className="mt-8 pt-8 border-t border-gray-100 dark:border-slate-700">
                <button onClick={logout} className={menuItemClass + " text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10"}>
                  <div className={menuItemIconClass + " text-red-600 bg-red-50 dark:bg-red-900/20"}><span className="material-symbols-outlined font-black">logout</span></div>
                  <span className="font-black flex-1 text-sm uppercase tracking-wider">Logout Session</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Overlays */}
      <PolicyOverlay isOpen={activeOverlay === 'help'} onClose={() => setActiveOverlay('none')} title="Help Center">
        <HelpContent />
      </PolicyOverlay>
      <PolicyOverlay isOpen={activeOverlay === 'refund'} onClose={() => setActiveOverlay('none')} title="Refund Policy">
        <RefundContent />
      </PolicyOverlay>
      <PolicyOverlay isOpen={activeOverlay === 'privacy'} onClose={() => setActiveOverlay('none')} title="Privacy Policy">
        <PrivacyPolicyContent />
      </PolicyOverlay>
      <PolicyOverlay isOpen={activeOverlay === 'profile'} onClose={() => setActiveOverlay('none')} title="User Profile">
        <ProfileContent profile={userProfile} />
      </PolicyOverlay>
    </div>
  );
};

export default App;