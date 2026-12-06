import React, { createContext, useContext, useEffect, useState } from 'react';
import { ASSET_IMAGES, INITIAL_LOGS, INITIAL_MOTORS, INITIAL_TRANSACTIONS } from '../data/seedData';
import {
  ActivityLog,
  FuelLevel,
  HandoverCondition,
  MotorUnit,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RentalTransaction,
  ReturnCondition,
  StaffRole,
  StaffRoleLabel,
} from '../types/rental';
import {
  calculateDays,
  calculateLatePenalty,
  formatIDR,
  formatTimeNow,
  generateNextCodes,
  TODAY_ISO,
} from '../utils/rentalCalc';

const STORAGE_KEY = 'agung_motor_roda_rental_v1';

interface StoredState {
  motors: MotorUnit[];
  transactions: RentalTransaction[];
  logs: ActivityLog[];
  activeStaffRole: StaffRole | null;
}

export interface CreateBookingInput {
  motorId: string;
  customerName: string;
  customerPhone: string;
  customerIdentity: string;
  customerNotes: string;
  startDate: string;
  endDate: string;
  paymentMethod: PaymentMethod;
}

export interface VerifyTransactionInput {
  transactionId: string;
  status: 'Menunggu Verifikasi' | 'Diverifikasi' | 'Ditolak';
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  verificationNotes: string;
  verifierRole: 'Admin Rental' | 'Petugas Rental';
}

export interface ProcessHandoverInput {
  transactionId: string;
  date: string;
  odometerKm: number;
  fuelLevel: FuelLevel;
  physicalCondition: HandoverCondition;
  notes: string;
  officerRole: 'Admin Rental' | 'Petugas Rental';
}

export interface ProcessReturnInput {
  transactionId: string;
  actualReturnDate: string;
  odometerKm: number;
  fuelLevel: FuelLevel;
  physicalCondition: ReturnCondition;
  notes: string;
  officerRole: 'Admin Rental' | 'Petugas Rental';
}

interface RentalContextValue {
  motors: MotorUnit[];
  transactions: RentalTransaction[];
  logs: ActivityLog[];
  activeStaffRole: StaffRole | null;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  loginStaff: (role: StaffRole) => void;
  logoutStaff: () => void;
  getStaffRoleLabel: (role: StaffRole | null) => StaffRoleLabel | 'Pelanggan';
  createBooking: (input: CreateBookingInput) => RentalTransaction | null;
  saveMotor: (motor: Omit<MotorUnit, 'id'> & { id?: string }) => void;
  deleteMotor: (motorId: string) => { ok: boolean; reason?: string };
  verifyTransaction: (input: VerifyTransactionInput) => void;
  quickVerifyPayment: (
    transactionId: string,
    verifierRole: 'Admin Rental' | 'Petugas Rental'
  ) => void;
  processHandover: (input: ProcessHandoverInput) => { ok: boolean; reason?: string };
  processReturn: (input: ProcessReturnInput) => {
    ok: boolean;
    reason?: string;
    penaltyAmount?: number;
    lateDays?: number;
  };
  resetDemoData: () => void;
}

const RentalContext = createContext<RentalContextValue | null>(null);

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (
        Array.isArray(parsed.motors) &&
        Array.isArray(parsed.transactions) &&
        Array.isArray(parsed.logs)
      ) {
        const migratedMotors = parsed.motors.map((m) =>
          m.imageUrl === 'svg-manual'
            ? {
                ...m,
                imageUrl: ASSET_IMAGES.supraGtr150,
                imageAlt: 'Foto Honda Supra GTR 150',
              }
            : m
        );
        return {
          motors: migratedMotors,
          transactions: parsed.transactions,
          logs: parsed.logs,
          activeStaffRole: parsed.activeStaffRole ?? null,
        };
      }
    }
  } catch {
    // Fallback to clean seed state if localStorage is unavailable or malformed
  }
  return {
    motors: INITIAL_MOTORS,
    transactions: INITIAL_TRANSACTIONS,
    logs: INITIAL_LOGS,
    activeStaffRole: null,
  };
}

export function RentalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(loadInitialState);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const getStaffRoleLabel = (role: StaffRole | null): StaffRoleLabel | 'Pelanggan' => {
    if (role === 'admin') return 'Admin Rental';
    if (role === 'petugas') return 'Petugas Rental';
    if (role === 'pemilik') return 'Pemilik Rental';
    return 'Pelanggan';
  };

  const loginStaff = (role: StaffRole) => {
    setState((prev) => ({ ...prev, activeStaffRole: role }));
  };

  const logoutStaff = () => {
    setState((prev) => ({ ...prev, activeStaffRole: null }));
  };

  const appendLog = (
    logs: ActivityLog[],
    actorRole: string,
    title: string,
    description: string,
    bookingCode?: string
  ): ActivityLog[] => {
    const newLog: ActivityLog = {
      id: `LOG-${Date.now()}`,
      timestamp: `${TODAY_ISO} ${formatTimeNow()}`,
      actorRole,
      title,
      description,
      bookingCode,
    };
    return [newLog, ...logs].slice(0, 30);
  };

  const createBooking = (input: CreateBookingInput): RentalTransaction | null => {
    const motor = state.motors.find((m) => m.id === input.motorId);
    if (!motor) return null;

    const days = calculateDays(input.startDate, input.endDate);
    const baseTotal = days * motor.dailyRate;
    const { bookingCode, paymentCode } = generateNextCodes(state.transactions);

    const created: RentalTransaction = {
      id: `TRX-${Date.now()}`,
      bookingCode,
      paymentCode,
      motorId: motor.id,
      motorName: motor.name,
      motorCategory: motor.category,
      motorPlate: motor.plateNumber,
      motorCc: motor.cc,
      dailyRate: motor.dailyRate,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerIdentity: input.customerIdentity.trim(),
      customerNotes: input.customerNotes.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      durationDays: days,
      baseTotal,
      paymentMethod: input.paymentMethod,
      paymentDate: TODAY_ISO,
      paymentStatus: 'Menunggu Verifikasi',
      status: 'Menunggu Verifikasi',
      lateDays: 0,
      penaltyAmount: 0,
      finalTotal: baseTotal,
      createdAt: `${TODAY_ISO} ${formatTimeNow()}`,
    };

    setState((prev) => ({
      ...prev,
      transactions: [created, ...prev.transactions],
      logs: appendLog(
        prev.logs,
        'Pelanggan',
        `Pemesanan baru ${bookingCode}`,
        `${created.customerName} mengajukan ${motor.name} (${formatIDR(baseTotal)}) — Menunggu Verifikasi.`,
        bookingCode
      ),
    }));

    return created;
  };

  const saveMotor = (motorInput: Omit<MotorUnit, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (motorInput.id) {
        const updatedMotors = prev.motors.map((m) =>
          m.id === motorInput.id ? { ...m, ...motorInput, id: m.id } : m
        );
        return {
          ...prev,
          motors: updatedMotors,
          logs: appendLog(
            prev.logs,
            getStaffRoleLabel(prev.activeStaffRole),
            `Data motor diperbarui`,
            `${motorInput.name} (${motorInput.plateNumber}) — status ${motorInput.status}.`
          ),
        };
      }

      const newId = `MTR-${String(prev.motors.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-3)}`;
      const created: MotorUnit = {
        ...motorInput,
        id: newId,
      };
      return {
        ...prev,
        motors: [created, ...prev.motors],
        logs: appendLog(
          prev.logs,
          getStaffRoleLabel(prev.activeStaffRole),
          `Unit motor baru ditambahkan`,
          `${created.name} (${created.plateNumber}) tarif ${formatIDR(created.dailyRate)} / hari.`
        ),
      };
    });
    showToast('Data motor berhasil disimpan.');
  };

  const deleteMotor = (motorId: string): { ok: boolean; reason?: string } => {
    const motor = state.motors.find((m) => m.id === motorId);
    if (!motor) return { ok: false, reason: 'Motor tidak ditemukan.' };
    const hasActiveOrder = state.transactions.some(
      (t) =>
        t.motorId === motorId &&
        (t.status === 'Menunggu Verifikasi' ||
          t.status === 'Diverifikasi' ||
          t.status === 'Berjalan')
    );
    if (hasActiveOrder) {
      return {
        ok: false,
        reason: 'Unit memiliki pemesanan aktif dan tidak dapat dihapus.',
      };
    }

    setState((prev) => ({
      ...prev,
      motors: prev.motors.filter((m) => m.id !== motorId),
      logs: appendLog(
        prev.logs,
        getStaffRoleLabel(prev.activeStaffRole),
        `Unit motor dihapus`,
        `${motor.name} (${motor.plateNumber}) dihapus dari daftar armada.`
      ),
    }));
    showToast(`Unit ${motor.name} dihapus.`);
    return { ok: true };
  };

  const verifyTransaction = (input: VerifyTransactionInput) => {
    setState((prev) => {
      const target = prev.transactions.find((t) => t.id === input.transactionId);
      if (!target) return prev;

      const nextStatus: OrderStatus =
        input.status === 'Ditolak' || input.paymentStatus === 'Ditolak'
          ? 'Ditolak'
          : input.status === 'Diverifikasi' && input.paymentStatus === 'Diverifikasi'
          ? 'Diverifikasi'
          : 'Menunggu Verifikasi';

      const updatedTransactions = prev.transactions.map((t) =>
        t.id === input.transactionId
          ? {
              ...t,
              status: nextStatus,
              paymentStatus: input.paymentStatus,
              paymentMethod: input.paymentMethod,
              verifiedByRole: input.verifierRole,
              verifiedAt: `${TODAY_ISO} ${formatTimeNow()}`,
              verificationNotes: input.verificationNotes.trim(),
            }
          : t
      );

      return {
        ...prev,
        transactions: updatedTransactions,
        logs: appendLog(
          prev.logs,
          input.verifierRole,
          `Verifikasi ${target.bookingCode}: ${nextStatus}`,
          `Diproses oleh ${input.verifierRole} (${formatIDR(target.finalTotal)}).`,
          target.bookingCode
        ),
      };
    });
    showToast('Status verifikasi pemesanan dan pembayaran disimpan.');
  };

  const quickVerifyPayment = (
    transactionId: string,
    verifierRole: 'Admin Rental' | 'Petugas Rental'
  ) => {
    setState((prev) => {
      const target = prev.transactions.find((t) => t.id === transactionId);
      if (!target) return prev;

      const nextOrderStatus: OrderStatus =
        target.status === 'Menunggu Verifikasi' ? 'Diverifikasi' : target.status;

      return {
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === transactionId
            ? {
                ...t,
                paymentStatus: 'Diverifikasi',
                status: nextOrderStatus,
                verifiedByRole: verifierRole,
                verifiedAt: `${TODAY_ISO} ${formatTimeNow()}`,
                verificationNotes:
                  t.verificationNotes ||
                  `Pembayaran ${t.paymentCode} diverifikasi oleh ${verifierRole}.`,
              }
            : t
        ),
        logs: appendLog(
          prev.logs,
          verifierRole,
          `Pembayaran ${target.paymentCode} diverifikasi`,
          `${target.bookingCode} (${formatIDR(target.finalTotal)}) diverifikasi oleh ${verifierRole}.`,
          target.bookingCode
        ),
      };
    });
    showToast('Pembayaran berhasil diverifikasi.');
  };

  const processHandover = (
    input: ProcessHandoverInput
  ): { ok: boolean; reason?: string } => {
    const trx = state.transactions.find((t) => t.id === input.transactionId);
    if (!trx) return { ok: false, reason: 'Transaksi tidak ditemukan.' };
    if (trx.status !== 'Diverifikasi') {
      return {
        ok: false,
        reason: 'Hanya pemesanan berstatus Diverifikasi yang dapat diserahkan.',
      };
    }

    const motor = state.motors.find((m) => m.id === trx.motorId);
    if (motor && input.odometerKm < motor.odometerKm) {
      return {
        ok: false,
        reason: `Kilometer awal tidak boleh lebih kecil dari odometer terakhir unit (${motor.odometerKm} km).`,
      };
    }

    setState((prev) => ({
      ...prev,
      motors: prev.motors.map((m) =>
        m.id === trx.motorId
          ? { ...m, status: 'Disewa', odometerKm: input.odometerKm }
          : m
      ),
      transactions: prev.transactions.map((t) =>
        t.id === trx.id
          ? {
              ...t,
              status: 'Berjalan',
              handover: {
                date: input.date,
                time: formatTimeNow(),
                odometerKm: input.odometerKm,
                fuelLevel: input.fuelLevel,
                physicalCondition: input.physicalCondition,
                notes: input.notes.trim(),
                officerRole: input.officerRole,
              },
            }
          : t
      ),
      logs: appendLog(
        prev.logs,
        input.officerRole,
        `Penyerahan unit ${trx.bookingCode}`,
        `${trx.motorName} diserahkan ke ${trx.customerName} (${input.odometerKm} km).`,
        trx.bookingCode
      ),
    }));

    showToast('Penyerahan motor berhasil dicatat.');
    return { ok: true };
  };

  const processReturn = (
    input: ProcessReturnInput
  ): { ok: boolean; reason?: string; penaltyAmount?: number; lateDays?: number } => {
    const trx = state.transactions.find((t) => t.id === input.transactionId);
    if (!trx) return { ok: false, reason: 'Transaksi tidak ditemukan.' };
    if (trx.status !== 'Berjalan') {
      return {
        ok: false,
        reason: 'Hanya penyewaan berstatus Berjalan yang dapat dikembalikan.',
      };
    }

    const initialKm = trx.handover?.odometerKm ?? 0;
    if (input.odometerKm < initialKm) {
      return {
        ok: false,
        reason: `Kilometer akhir tidak boleh lebih kecil dari kilometer awal (${initialKm} km).`,
      };
    }

    const { lateDays, penaltyPerDay, penaltyAmount } = calculateLatePenalty(
      trx.endDate,
      input.actualReturnDate,
      trx.dailyRate
    );
    const finalTotal = trx.baseTotal + penaltyAmount;
    const nextMotorStatus =
      input.physicalCondition === 'Ada Kerusakan Baru' ? 'Perawatan' : 'Tersedia';

    setState((prev) => ({
      ...prev,
      motors: prev.motors.map((m) =>
        m.id === trx.motorId
          ? { ...m, status: nextMotorStatus, odometerKm: input.odometerKm }
          : m
      ),
      transactions: prev.transactions.map((t) =>
        t.id === trx.id
          ? {
              ...t,
              status: 'Selesai',
              lateDays,
              penaltyAmount,
              finalTotal,
              returnData: {
                actualReturnDate: input.actualReturnDate,
                time: formatTimeNow(),
                odometerKm: input.odometerKm,
                fuelLevel: input.fuelLevel,
                physicalCondition: input.physicalCondition,
                lateDays,
                penaltyPerDay,
                penaltyAmount,
                notes: input.notes.trim(),
                officerRole: input.officerRole,
              },
            }
          : t
      ),
      logs: appendLog(
        prev.logs,
        input.officerRole,
        `Pengembalian ${trx.bookingCode} selesai`,
        lateDays > 0
          ? `${trx.motorName} kembali terlambat ${lateDays} hari (denda otomatis ${formatIDR(penaltyAmount)}).`
          : `${trx.motorName} kembali tepat waktu tanpa denda.`,
        trx.bookingCode
      ),
    }));

    showToast(
      lateDays > 0
        ? `Pengembalian dicatat dengan denda otomatis ${formatIDR(penaltyAmount)}.`
        : 'Pengembalian motor berhasil dicatat (Tepat Waktu).'
    );

    return { ok: true, penaltyAmount, lateDays };
  };

  const resetDemoData = () => {
    setState({
      motors: INITIAL_MOTORS,
      transactions: INITIAL_TRANSACTIONS,
      logs: INITIAL_LOGS,
      activeStaffRole: state.activeStaffRole,
    });
    showToast('Data demo dikembalikan ke kondisi awal.');
  };

  return (
    <RentalContext.Provider
      value={{
        motors: state.motors,
        transactions: state.transactions,
        logs: state.logs,
        activeStaffRole: state.activeStaffRole,
        toastMessage,
        showToast,
        loginStaff,
        logoutStaff,
        getStaffRoleLabel,
        createBooking,
        saveMotor,
        deleteMotor,
        verifyTransaction,
        quickVerifyPayment,
        processHandover,
        processReturn,
        resetDemoData,
      }}
    >
      {children}
    </RentalContext.Provider>
  );
}

export function useRentalStore(): RentalContextValue {
  const ctx = useContext(RentalContext);
  if (!ctx) {
    throw new Error('useRentalStore must be used within RentalProvider');
  }
  return ctx;
}
