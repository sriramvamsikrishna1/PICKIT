
export enum JobStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  IN_QUEUE = 'IN_QUEUE',
  WAITING = 'WAITING',
  PRINTING = 'PRINTING',
  READY = 'READY',
  COMPLETED = 'COMPLETED'
}

export type UserRole = 'student' | 'owner';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  agreedToAlerts: boolean;
}

export interface ShopConfig {
  id: string;
  name: string;
  address: string;
  mapsUri?: string;
  lat?: number;
  lng?: number;
  printers: number;
  ppm: number;
  maxCapacity: number;
  openingTime: string;
  closingTime: string;
  rates: {
    bw_single: number;
    bw_double: number;
    color_single: number;
    color_double: number;
  };
  isOnline: boolean;
  upiId?: string;
  upiPhone?: string;
}

export interface PrintJob {
  id: string;
  fileName: string;
  fileSize: string;
  userName: string;
  userPhone: string;
  pages: number;
  copies: number;
  type: 'BW' | 'Color' | 'Glossy';
  printSide: 'single' | 'double';
  status: JobStatus;
  progress: number;
  cost: number;
  timestamp: number;
  shopId: string;
  priority?: boolean;
  isUrgent?: boolean;
}

export interface Stats {
  printersActive: number;
  totalPrinters: number;
  jobsInQueue: number;
  estimatedWaitMinutes: number;
  revenueToday: number;
}
