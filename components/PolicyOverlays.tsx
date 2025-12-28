import React from 'react';
import { UserProfile } from '../types';

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const PolicyOverlay: React.FC<OverlayProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[300] bg-white dark:bg-slate-800 flex flex-col animate-in slide-in-from-bottom duration-300">
      <header className="h-16 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between px-6 shrink-0">
        <h2 className="font-black text-gray-900 dark:text-white uppercase text-xs tracking-widest">{title}</h2>
        <button onClick={onClose} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-slate-700">
          <span className="material-symbols-outlined text-gray-400 font-black">close</span>
        </button>
      </header>
      <div className="flex-1 overflow-y-auto p-8 prose prose-slate dark:prose-invert max-w-none">
        {children}
      </div>
    </div>
  );
};

export const ProfileContent: React.FC<{ profile: UserProfile | null }> = ({ profile }) => {
  if (!profile) return null;
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="relative group">
          <div className="size-24 bg-gray-100 dark:bg-slate-700 rounded-full border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden flex items-center justify-center">
            <span className="material-symbols-outlined text-gray-400 text-5xl">person</span>
          </div>
          <button className="absolute bottom-0 right-0 size-8 bg-primary text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform">
            <span className="material-symbols-outlined text-sm">edit</span>
          </button>
        </div>
        <div>
          <h3 className="text-xl font-black text-gray-900 dark:text-white leading-tight">{profile.name}</h3>
          <p className="text-xs font-black text-primary uppercase tracking-widest mt-1">Verified Student</p>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <div className="p-6 bg-gray-50 dark:bg-slate-900/50 rounded-3xl border-2 border-gray-100 dark:border-slate-700 space-y-4">
          <div className="flex items-center gap-4">
            <div className="size-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-gray-400 shrink-0 shadow-sm">
              <span className="material-symbols-outlined">email</span>
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Email Address</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{profile.email}</p>
            </div>
          </div>

          <div className="h-px bg-gray-200 dark:bg-slate-700 ml-14"></div>

          <div className="flex items-center gap-4">
            <div className="size-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-gray-400 shrink-0 shadow-sm">
              <span className="material-symbols-outlined">phone_iphone</span>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Mobile Number</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white">{profile.phone}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-primary/5 p-6 rounded-3xl border-2 border-primary/10">
        <div className="flex items-center gap-3 mb-2">
          <span className="material-symbols-outlined text-primary">security</span>
          <p className="text-xs font-black text-primary uppercase">Secure Profile</p>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
          Your profile information is only used to facilitate print identification and SMS status alerts at connected shops.
        </p>
      </div>
    </div>
  );
};

export const HelpContent = () => (
  <div className="space-y-8">
    <section>
      <h3 className="text-primary font-black">How do I print?</h3>
      <p className="text-gray-900 dark:text-gray-400 leading-relaxed font-medium">
        1. Locate your nearest PickIT shop via the scanner.<br/>
        2. Upload your PDF or Image file.<br/>
        3. Choose B/W or Color and confirm the pricing.<br/>
        4. Pay via your preferred UPI app.<br/>
        5. Wait for the notification and pick up your documents.
      </p>
    </section>
    <section>
      <h3 className="text-primary font-black">Troubleshooting</h3>
      <p className="text-gray-900 dark:text-gray-400 leading-relaxed font-medium">
        If the printer is jammed or the shop is closed, please contact the shop owner directly or initiate a refund request through the help section within 2 hours of payment.
      </p>
    </section>
  </div>
);

export const RefundContent = () => (
  <div className="space-y-8">
    <div className="p-4 bg-amber-50 rounded-2xl border-2 border-amber-200">
       <p className="text-xs text-amber-900 font-bold">Standard refund processing takes 3-5 business days.</p>
    </div>
    <section>
      <h3 className="font-black text-gray-900 dark:text-white">1. Payment Failures</h3>
      <p className="text-gray-900 dark:text-gray-400 leading-relaxed font-medium">If your payment was deducted but the status shows "Unpaid", our system will automatically initiate a reversal within 24 hours.</p>
    </section>
    <section>
      <h3 className="font-black text-gray-900 dark:text-white">2. Print Quality Issues</h3>
      <p className="text-gray-900 dark:text-gray-400 leading-relaxed font-medium">We use AI to warn about low-quality images. If you ignore these warnings, refunds may not be possible. For all other issues, talk to the shop owner before marking the job as collected.</p>
    </section>
  </div>
);

export const PrivacyPolicyContent = () => (
  <div className="space-y-8">
    <section>
      <h3 className="font-black text-gray-900 dark:text-white">Data Privacy</h3>
      <p className="text-gray-900 dark:text-gray-400 leading-relaxed font-medium">
        PickIT utilizes P2P (Peer-to-Peer) technology. Your files are shared directly with the shop owner's device and are never stored on a centralized server.
      </p>
    </section>
    <section>
      <h3 className="font-black text-gray-900 dark:text-white">Information We Collect</h3>
      <p className="text-gray-900 dark:text-gray-400 leading-relaxed font-medium">
        We only store your Name, Email, and Phone number locally on your device to facilitate real-time alerts and identity verification at the shop.
      </p>
    </section>
  </div>
);
