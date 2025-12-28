import { JobStatus, PrintJob, Stats } from './types';

export const INITIAL_JOBS: PrintJob[] = [
  {
    id: '1',
    fileName: 'Thesis_Final_v2.pdf',
    fileSize: '2.4 MB',
    userName: 'Arjun K.',
    // Added missing userPhone property
    userPhone: '+91 98765 43210',
    pages: 24,
    // Added missing copies property
    copies: 1,
    type: 'BW',
    status: JobStatus.PRINTING,
    progress: 12,
    priority: true,
    // Fix: replaced doubleSided with printSide to match PrintJob interface
    printSide: 'double',
    cost: 48,
    timestamp: Date.now(),
    shopId: 'SHOP_001'
  },
  {
    id: '2',
    fileName: 'Lab_Report_Physics.docx',
    fileSize: '1.2 MB',
    userName: 'Sarah M.',
    // Added missing userPhone property
    userPhone: '+91 98765 43211',
    pages: 5,
    // Added missing copies property
    copies: 2,
    type: 'Color',
    status: JobStatus.WAITING,
    progress: 0,
    // Fix: replaced doubleSided with printSide to match PrintJob interface
    printSide: 'single',
    cost: 50,
    timestamp: Date.now(),
    shopId: 'SHOP_001'
  },
  {
    id: '3',
    fileName: 'Poster_Design_A3.pdf',
    fileSize: '5.5 MB',
    userName: 'Rohan D.',
    // Added missing userPhone property
    userPhone: '+91 98765 43212',
    pages: 1,
    // Added missing copies property
    copies: 1,
    type: 'Glossy',
    status: JobStatus.READY,
    progress: 100,
    // Fix: replaced doubleSided with printSide to match PrintJob interface
    printSide: 'single',
    cost: 75,
    timestamp: Date.now(),
    shopId: 'SHOP_001'
  },
  {
    id: '4',
    fileName: 'Scan_ID_Card.jpg',
    fileSize: '350 KB',
    userName: 'Priya S.',
    // Added missing userPhone property
    userPhone: '+91 98765 43213',
    pages: 2,
    // Added missing copies property
    copies: 1,
    type: 'BW',
    status: JobStatus.WAITING,
    progress: 0,
    // Fix: replaced doubleSided with printSide to match PrintJob interface
    printSide: 'double',
    cost: 4,
    timestamp: Date.now(),
    shopId: 'SHOP_001'
  }
];

export const INITIAL_STATS: Stats = {
  printersActive: 2,
  totalPrinters: 2,
  jobsInQueue: 5,
  estimatedWaitMinutes: 12,
  revenueToday: 4250
};