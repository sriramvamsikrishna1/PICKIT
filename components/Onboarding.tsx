import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile, ShopConfig } from '../types';
import { verifyShopLocation } from '../services/geminiService';
import { Logo } from './Logo';

interface OnboardingProps {
  onComplete: (profile: UserProfile, shop?: ShopConfig) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<UserRole>('student');
  const [profile, setProfile] = useState<UserProfile>({
    name: '', email: '', phone: '', role: 'student', agreedToAlerts: false
  });
  const [shop, setShop] = useState<Partial<ShopConfig>>({
    name: '', address: '', printers: 1, ppm: 10,
    rates: { bw_single: 2, bw_double: 3, color_single: 10, color_double: 15 },
    upiId: '', upiPhone: ''
  });
  
  // Validation States
  const [emailError, setEmailError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'fetching' | 'success' | 'error'>('idle');
  const [isLocationAutofilled, setIsLocationAutofilled] = useState(false);

  // Strict Validation Rules
  const validateEmail = (email: string) => {
    if (!email) return null;
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!regex.test(email)) return "Enter a valid email address";
    const parts = email.split('@');
    const domain = parts[1]?.toLowerCase();
    const fakePrefixes = ['test', 'example', 'abc', 'xyz', 'none', 'fake', 'dummy'];
    if (fakePrefixes.some(p => domain?.startsWith(p))) return "Please use a real email address";
    return null;
  };

  const validatePhone = (phone: string) => {
    if (!phone) return null;
    const numeric = phone.replace(/\D/g, '');
    if (numeric.length !== 10) return "Enter a valid Indian mobile number";
    return null;
  };

  useEffect(() => {
    setEmailError(validateEmail(profile.email));
  }, [profile.email]);

  useEffect(() => {
    setPhoneError(validatePhone(profile.phone));
  }, [profile.phone]);

  const isProfileValid = profile.name.trim().length > 2 && 
                         profile.email && !emailError && 
                         profile.phone && !phoneError;

  const handleGetCurrentLocation = () => {
    // Non-blocking UI update
    setLocationStatus('fetching');
    
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      setLocationStatus('error');
      return;
    }

    // Set a strict 3s timeout for GPS hardware response
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Proceed with verification in background
        setIsVerifying(true);
        verifyShopLocation(`${latitude}, ${longitude}`, latitude, longitude)
          .then(res => {
            const detectedAddress = res.placeName || res.feedback || `Verified Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
            setShop(prev => ({ 
              ...prev, 
              address: detectedAddress, 
              lat: latitude,
              lng: longitude,
              mapsUri: res.mapsUri || undefined
            }));
            setIsLocationAutofilled(true);
            setLocationStatus('success');
          })
          .catch(err => {
            console.error(err);
            setLocationStatus('error');
          })
          .finally(() => {
            setIsVerifying(false);
          });
      },
      (error) => {
        setLocationStatus('error');
        if (error.code === error.TIMEOUT) {
          alert("Couldn’t fetch location quickly. Try again or enter manually.");
        } else {
          alert("Location access is required for Shop Owners.");
        }
      },
      { enableHighAccuracy: true, timeout: 3000 }
    );
  };

  const handleNext = () => {
    // Instant transitions - no await here
    if (step === 1) setStep(2);
    else if (step === 2) setStep(role === 'student' ? 3 : 4);
    else if (step === 3) {
      onComplete({ ...profile, phone: `+91${profile.phone.replace(/\D/g, '')}`, role });
    }
    else if (step === 4) setStep(5);
    else if (step === 5) setStep(6);
    else if (step === 6) {
      const uniqueId = `PICKIT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      onComplete({ ...profile, phone: `+91${profile.phone.replace(/\D/g, '')}`, role }, { ...shop as ShopConfig, id: uniqueId, isOnline: true });
    }
  };

  const inputClass = "w-full h-14 px-6 bg-white dark:bg-slate-900 border-2 border-gray-400 dark:border-slate-700 rounded-2xl font-black text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-slate-500 focus:ring-4 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all disabled:bg-gray-100 dark:disabled:bg-slate-800 disabled:text-gray-500 disabled:cursor-not-allowed shadow-sm";
  const labelClass = "text-[10px] font-black uppercase text-gray-800 dark:text-slate-500 ml-1 mb-1 block tracking-wider";

  const isUpiValid = (shop.upiId && shop.upiId.includes('@')) || (shop.upiPhone && shop.upiPhone.length === 10);

  return (
    <div className="flex-1 bg-gray-100 dark:bg-slate-900 flex flex-col items-center justify-center p-8 min-h-screen">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-2xl border-2 border-gray-200 dark:border-slate-700 animate-in fade-in zoom-in duration-300">
        <Logo size="md" className="mx-auto" />
        
        {step === 1 && (
          <div className="text-center space-y-6">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Select your role</h1>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setRole('student')} className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 ${role === 'student' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-500 bg-gray-50 dark:bg-slate-900 hover:border-gray-400'}`}>
                <span className="material-symbols-outlined text-3xl font-bold">school</span>
                <span className="font-black">Student</span>
              </button>
              <button onClick={() => setRole('owner')} className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 ${role === 'owner' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-500 bg-gray-50 dark:bg-slate-900 hover:border-gray-400'}`}>
                <span className="material-symbols-outlined text-3xl font-bold">storefront</span>
                <span className="font-black">Owner</span>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-in slide-in-from-right duration-200">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Profile Details</h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Full Name</label>
                <input type="text" placeholder="e.g. John Doe" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Email Address</label>
                <input type="email" placeholder="john@example.com" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} className={`${inputClass} ${emailError ? 'border-red-600' : ''}`} />
                {emailError && <p className="text-[11px] font-bold text-red-600 mt-1">{emailError}</p>}
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <div className="flex">
                  <span className="h-14 flex items-center px-4 bg-gray-100 dark:bg-slate-700 rounded-l-2xl border-2 border-r-0 border-gray-400 dark:border-slate-600 font-black text-gray-800 dark:text-slate-400">+91</span>
                  <input type="tel" maxLength={10} placeholder="10-digit mobile" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value.replace(/\D/g, '')})} className={`${inputClass} rounded-l-none ${phoneError ? 'border-red-600' : ''}`} />
                </div>
                {phoneError && <p className="text-[11px] font-bold text-red-600 mt-1">{phoneError}</p>}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-200 text-center">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Alerts Consent</h2>
            <div className="bg-gray-100 dark:bg-slate-900/50 p-6 rounded-3xl border-2 border-gray-200 dark:border-slate-800">
              <label className="flex items-start gap-4 cursor-pointer text-left">
                <input type="checkbox" checked={profile.agreedToAlerts} onChange={e => setProfile({...profile, agreedToAlerts: e.target.checked})} className="mt-1 size-5 rounded border-gray-400 dark:border-slate-700 text-primary focus:ring-primary" />
                <span className="text-sm text-gray-900 dark:text-slate-300 font-black leading-relaxed">
                  I agree to receive transactional SMS alerts for my print job status.
                </span>
              </label>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-200">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Shop Setup</h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Shop Name</label>
                <input placeholder="e.g. Campus QuickPrint" className={inputClass} value={shop.name} onChange={e => setShop({...shop, name: e.target.value})} />
              </div>
              <div>
                <label className={labelClass}>Shop Address</label>
                <div className="relative">
                  <input 
                    placeholder={locationStatus === 'fetching' ? "Fetching location..." : "Street, Area, Building..."} 
                    className={`${inputClass} ${locationStatus === 'fetching' ? 'animate-pulse' : ''}`} 
                    value={shop.address} 
                    readOnly={isLocationAutofilled || isVerifying} 
                    onChange={e => setShop({...shop, address: e.target.value})} 
                  />
                  {(isVerifying || locationStatus === 'fetching') && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      <span className="material-symbols-outlined animate-spin text-primary">sync</span>
                    </div>
                  )}
                </div>
                {isLocationAutofilled && <p className="text-[9px] font-black text-emerald-700 mt-1 uppercase tracking-wider flex items-center gap-1"><span className="material-symbols-outlined text-[12px]">verified</span> GPS Verified</p>}
              </div>
              <button 
                onClick={handleGetCurrentLocation} 
                disabled={locationStatus === 'fetching' || isVerifying} 
                className="w-full h-12 bg-primary text-white rounded-xl font-black flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md active:scale-95"
              >
                <span className={`material-symbols-outlined text-sm font-black ${locationStatus === 'fetching' ? 'animate-pulse' : ''}`}>my_location</span>
                {locationStatus === 'fetching' || isVerifying ? "Verifying..." : "Use Current Location"}
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-200">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Pricing Model</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border-2 border-gray-200 dark:border-slate-700 shadow-sm">
                <label className={labelClass}>B/W Rate (₹)</label>
                <input type="number" value={shop.rates?.bw_single} onChange={e => setShop({...shop, rates: {...shop.rates!, bw_single: parseFloat(e.target.value)}})} className="w-full bg-transparent border-none font-black text-gray-900 dark:text-white text-xl p-0 focus:ring-0" />
              </div>
              <div className="p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border-2 border-gray-200 dark:border-slate-700 shadow-sm">
                <label className={labelClass}>Color Rate (₹)</label>
                <input type="number" value={shop.rates?.color_single} onChange={e => setShop({...shop, rates: {...shop.rates!, color_single: parseFloat(e.target.value)}})} className="w-full bg-transparent border-none font-black text-gray-900 dark:text-white text-xl p-0 focus:ring-0" />
              </div>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-200">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Payment Setup</h2>
            <p className="text-xs text-gray-800 dark:text-slate-500 font-bold leading-relaxed">Required to receive payments directly from students via UPI apps like GPay or PhonePe.</p>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>UPI ID (Recommended)</label>
                <input placeholder="e.g. shopname@okicici" value={shop.upiId} onChange={e => setShop({...shop, upiId: e.target.value})} className={inputClass} />
              </div>
              <div className="relative">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t-2 border-gray-300 dark:border-slate-700"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-slate-800 px-2 text-gray-600 font-black">OR</span>
                </div>
              </div>
              <div>
                <label className={labelClass}>UPI Linked Mobile</label>
                <div className="flex">
                  <span className="h-14 flex items-center px-4 bg-gray-100 dark:bg-slate-700 rounded-l-2xl border-2 border-r-0 border-gray-400 dark:border-slate-600 font-black text-gray-800 dark:text-slate-400">+91</span>
                  <input maxLength={10} placeholder="10-digit number" value={shop.upiPhone} onChange={e => setShop({...shop, upiPhone: e.target.value.replace(/\D/g, '')})} className={`${inputClass} rounded-l-none`} />
                </div>
              </div>
            </div>
            {!isUpiValid && <p className="text-[10px] font-black text-red-700 uppercase animate-pulse">One payment method is mandatory</p>}
          </div>
        )}

        <button 
          onClick={handleNext} 
          disabled={isVerifying || (step === 2 && !isProfileValid) || (step === 3 && !profile.agreedToAlerts) || (step === 4 && (!shop.address || !shop.name || locationStatus !== 'success')) || (step === 6 && !isUpiValid)} 
          className="w-full h-14 bg-primary text-white rounded-2xl font-black shadow-xl shadow-primary/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
        >
          {step === 6 ? "Finish Setup" : "Continue"}
        </button>
      </div>
    </div>
  );
};