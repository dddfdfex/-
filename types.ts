
export type Gender = 'Male' | 'Female';

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'reception';
  name: string;
  code?: string;
}

export interface ShiftLog {
  id: string;
  userId: string;
  userName: string;
  userCode: string;
  startTime: string;
  endTime?: string;
  date: string;
}

export interface Package {
  id: string;
  name: string;
  durationInDays: number;
  price: number;
}

export interface Coach {
  id: string;
  name: string;
}

export interface Member {
  id: string;
  fullName: string;
  barcode: string;
  phone: string;
  age: number;
  gender: Gender;
  packageId: string;
  coachId: string;
  photoUrl: string;
  joinDate: string;
  expiryDate: string;
  status: 'active' | 'inactive';
}

export interface Attendance {
  id: string;
  memberId: string;
  memberName: string;
  timestamp: string; // ISO String
  receptionistName: string;
  receptionistCode: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: 'supplements' | 'accessories';
}

export interface Sale {
  id: string;
  serialNumber: string; // رقم الفاتورة الموحد
  productId: string;
  productName: string;
  customerName: string;
  quantity: number;
  totalPrice: number;
  timestamp: string;
  receptionistName: string;
  receptionistCode: string;
  status: 'completed' | 'refunded'; // حالة الفاتورة
}

export interface SystemSettings {
  gymName: string;
  gymLogo: string;
  adminUsername: string;
  adminPasswordHash: string;
}
