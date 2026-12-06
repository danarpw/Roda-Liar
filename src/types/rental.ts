export type MotorCategory = 'Matic' | 'Manual' | 'Sport';

export type MotorStatus = 'Tersedia' | 'Disewa' | 'Perawatan';

export type OrderStatus =
  | 'Menunggu Verifikasi'
  | 'Diverifikasi'
  | 'Berjalan'
  | 'Selesai'
  | 'Ditolak';

export type PaymentStatus = 'Menunggu Verifikasi' | 'Diverifikasi' | 'Ditolak';

export type PaymentMethod = 'Transfer Bank' | 'Tunai di Tempat';

export type StaffRole = 'admin' | 'petugas' | 'pemilik';

export type StaffRoleLabel = 'Admin Rental' | 'Petugas Rental' | 'Pemilik Rental';

export type FuelLevel = 'Penuh' | '3/4 Tangki' | '1/2 Tangki' | '1/4 Tangki';

export type HandoverCondition =
  | 'Baik / Mulus'
  | 'Ada Goresan Ringan'
  | 'Perlu Catatan Khusus';

export type ReturnCondition = 'Baik / Sesuai Kondisi Awal' | 'Ada Kerusakan Baru';

export interface MotorUnit {
  id: string;
  name: string;
  category: MotorCategory;
  cc: number;
  transmission: string;
  plateNumber: string;
  year: number;
  seatCapacity: number;
  dailyRate: number;
  status: MotorStatus;
  odometerKm: number;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export interface HandoverRecord {
  date: string;
  time: string;
  odometerKm: number;
  fuelLevel: FuelLevel;
  physicalCondition: HandoverCondition;
  notes: string;
  officerRole: 'Admin Rental' | 'Petugas Rental';
}

export interface ReturnRecord {
  actualReturnDate: string;
  time: string;
  odometerKm: number;
  fuelLevel: FuelLevel;
  physicalCondition: ReturnCondition;
  lateDays: number;
  penaltyPerDay: number;
  penaltyAmount: number;
  notes: string;
  officerRole: 'Admin Rental' | 'Petugas Rental';
}

export interface RentalTransaction {
  id: string;
  bookingCode: string;
  paymentCode: string;
  motorId: string;
  motorName: string;
  motorCategory: MotorCategory;
  motorPlate: string;
  motorCc: number;
  dailyRate: number;
  customerName: string;
  customerPhone: string;
  customerIdentity: string;
  customerNotes: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  baseTotal: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  verifiedByRole?: 'Admin Rental' | 'Petugas Rental';
  verifiedAt?: string;
  verificationNotes?: string;
  handover?: HandoverRecord;
  returnData?: ReturnRecord;
  lateDays: number;
  penaltyAmount: number;
  finalTotal: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actorRole: string;
  title: string;
  description: string;
  bookingCode?: string;
}
