
import React from 'react';

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const PolicyOverlay: React.FC<OverlayProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] bg-white dark:bg-slate-800 flex flex-col animate-in slide-in-from-bottom duration-300">
      <header className="h-16 border-b dark:border-slate-700 flex items-center justify-between px-6 shrink-0">
        <h2 className="font-black text-gray-900 dark:text-white uppercase text-xs tracking-widest">{title}</h2>
        <button onClick={onClose} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-slate-700">
          <span className="material-symbols-outlined text-gray-400">close</span>
        </button>
      </header>
      <div className="flex-1 overflow-y-auto p-8 prose prose-slate dark:prose-invert max-w-none">
        {children}
      </div>
    </div>
  );
};

export const HelpContent = () => (
  <div className="space-y-8">
    <section>
      <h3 className="text-primary font-black">How do I print?</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
        1. Locate your nearest PickIT shop via the scanner.<br/>
        2. Upload your PDF or Image file.<br/>
        3. Choose B/W or Color and confirm the pricing.<br/>
        4. Pay via your preferred UPI app.<br/>
        5. Wait for the notification and pick up your documents.
      </p>
    </section>
    <section>
      <h3 className="text-primary font-black">Troubleshooting</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
        If the printer is jammed or the shop is closed, please contact the shop owner directly or initiate a refund request through the help section within 2 hours of payment.
      </p>
    </section>
  </div>
);

export const RefundContent = () => (
  <div className="space-y-8">
    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
       <p className="text-xs text-amber-800 font-bold">Standard refund processing takes 3-5 business days.</p>
    </div>
    <section>
      <h3 className="font-black">1. Payment Failures</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">If your payment was deducted but the status shows "Unpaid", our system will automatically initiate a reversal within 24 hours.</p>
    </section>
    <section>
      <h3 className="font-black">2. Print Quality Issues</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">We use AI to warn about low-quality images. If you ignore these warnings, refunds may not be possible. For all other issues, talk to the shop owner before marking the job as collected.</p>
    </section>
  </div>
);

export const PrivacyPolicyContent = () => (
  <div className="space-y-8">
    <section>
      <h3 className="font-black">Data Privacy</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
        PickIT utilizes P2P (Peer-to-Peer) technology. Your files are shared directly with the shop owner's device and are never stored on a centralized server.
      </p>
    </section>
    <section>
      <h3 className="font-black">Information We Collect</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
        We only store your Name, Email, and Phone number locally on your device to facilitate real-time alerts and identity verification at the shop.
      </p>
    </section>
  </div>
);

interface SettingsProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (val: boolean) => void;
}

export const SettingsContent: React.FC<SettingsProps> = ({ 
  isDarkMode, 
  setIsDarkMode, 
  notificationsEnabled, 
  setNotificationsEnabled 
}) => (
  <div className="space-y-8">
    <section className="space-y-4">
      <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Appearance</h3>
      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-gray-400">dark_mode</span>
          <span className="font-bold text-gray-700 dark:text-gray-300 text-sm">Dark Mode</span>
        </div>
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`w-12 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-primary' : 'bg-gray-300'}`}
        >
          <div className={`absolute top-1 size-4 bg-white rounded-full transition-all ${isDarkMode ? 'right-1' : 'left-1'}`}></div>
        </button>
      </div>
    </section>

    <section className="space-y-4">
      <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Alerts & Notifications</h3>
      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-gray-400">notifications</span>
          <span className="font-bold text-gray-700 dark:text-gray-300 text-sm">Real-time SMS Alerts</span>
        </div>
        <button 
          onClick={() => setNotificationsEnabled(!notificationsEnabled)}
          className={`w-12 h-6 rounded-full transition-colors relative ${notificationsEnabled ? 'bg-emerald-500' : 'bg-gray-300'}`}
        >
          <div className={`absolute top-1 size-4 bg-white rounded-full transition-all ${notificationsEnabled ? 'right-1' : 'left-1'}`}></div>
        </button>
      </div>
      <p className="text-[10px] text-gray-400 font-bold leading-relaxed px-1">
        Disabling notifications will mute status updates. Live tracking will still work in-app.
      </p>
    </section>
  </div>
);
