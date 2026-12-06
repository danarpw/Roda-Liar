import { useMemo, useState } from 'react';
import { BookingFormView } from './components/customer/BookingFormView';
import { CustomerCatalogView } from './components/customer/CustomerCatalogView';
import { CustomerLayout, CustomerPage } from './components/customer/CustomerLayout';
import { CustomerOrdersView } from './components/customer/CustomerOrdersView';
import { MotorDetailView } from './components/customer/MotorDetailView';
import { ToastNotice } from './components/shared/ToastNotice';
import { AdminWorkspace } from './components/staff/AdminWorkspace';
import { PemilikWorkspace } from './components/staff/PemilikWorkspace';
import { PetugasWorkspace } from './components/staff/PetugasWorkspace';
import { StaffLoginView } from './components/staff/StaffLoginView';
import { RentalProvider, useRentalStore } from './store/useRentalStore';
import { MotorUnit, StaffRole } from './types/rental';

function RentalRouter() {
  const { motors, activeStaffRole, logoutStaff, showToast } = useRentalStore();

  const [customerPage, setCustomerPage] = useState<CustomerPage>('katalog');
  const [selectedMotorId, setSelectedMotorId] = useState<string>(
    motors[0]?.id ?? 'MTR-01'
  );
  const [startDate, setStartDate] = useState('2026-12-06');
  const [endDate, setEndDate] = useState('2026-12-08');
  const [staffViewActive, setStaffViewActive] = useState<boolean>(
    Boolean(activeStaffRole)
  );

  const selectedMotor: MotorUnit = useMemo(() => {
    return motors.find((m) => m.id === selectedMotorId) ?? motors[0];
  }, [motors, selectedMotorId]);

  const handleDatesChange = (nextStart: string, nextEnd: string) => {
    setStartDate(nextStart);
    if (nextEnd < nextStart) {
      setEndDate(nextStart);
    } else {
      setEndDate(nextEnd);
    }
  };

  const handleStaffLoginSuccess = (role: StaffRole) => {
    if (role) {
      setStaffViewActive(true);
    }
  };

  const handleStaffLogout = () => {
    logoutStaff();
    setStaffViewActive(false);
    setCustomerPage('login');
    showToast('Keluar dari area staf internal.');
  };

  const handleSwitchPublic = () => {
    setStaffViewActive(false);
    setCustomerPage('katalog');
  };

  // Internal Staff Workspaces
  if (staffViewActive && activeStaffRole === 'admin') {
    return (
      <>
        <AdminWorkspace
          onLogout={handleStaffLogout}
          onSwitchPublic={handleSwitchPublic}
        />
        <ToastNotice />
      </>
    );
  }

  if (staffViewActive && activeStaffRole === 'petugas') {
    return (
      <>
        <PetugasWorkspace
          onLogout={handleStaffLogout}
          onSwitchPublic={handleSwitchPublic}
        />
        <ToastNotice />
      </>
    );
  }

  if (staffViewActive && activeStaffRole === 'pemilik') {
    return (
      <>
        <PemilikWorkspace
          onLogout={handleStaffLogout}
          onSwitchPublic={handleSwitchPublic}
        />
        <ToastNotice />
      </>
    );
  }

  // Staff Login View (no public header)
  if (customerPage === 'login') {
    return (
      <>
        <StaffLoginView
          onBackToCatalog={() => setCustomerPage('katalog')}
          onSuccessLogin={handleStaffLoginSuccess}
        />
        <ToastNotice />
      </>
    );
  }

  // Customer Pages (no login required)
  return (
    <>
      <CustomerLayout
        activePage={customerPage}
        onNavigate={(page) => setCustomerPage(page)}
        focusedHeader={customerPage === 'booking'}
        backLabel="Kembali ke Detail Motor"
        onBack={() => setCustomerPage('detail')}
      >
        {customerPage === 'katalog' && (
          <CustomerCatalogView
            startDate={startDate}
            endDate={endDate}
            onChangeDates={handleDatesChange}
            onSelectDetail={(motor) => {
              setSelectedMotorId(motor.id);
              setCustomerPage('detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectBook={(motor) => {
              setSelectedMotorId(motor.id);
              setCustomerPage('booking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenOrders={() => {
              setCustomerPage('pesanan');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {customerPage === 'detail' && selectedMotor && (
          <MotorDetailView
            motor={selectedMotor}
            startDate={startDate}
            endDate={endDate}
            onChangeDates={handleDatesChange}
            onBack={() => setCustomerPage('katalog')}
            onBook={() => {
              setCustomerPage('booking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {customerPage === 'booking' && selectedMotor && (
          <BookingFormView
            motor={selectedMotor}
            startDate={startDate}
            endDate={endDate}
            onChangeDates={handleDatesChange}
            onViewOrders={() => {
              setCustomerPage('pesanan');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {customerPage === 'pesanan' && (
          <CustomerOrdersView
            onBrowseCatalog={() => {
              setCustomerPage('katalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </CustomerLayout>
      <ToastNotice />
    </>
  );
}

export default function App() {
  return (
    <RentalProvider>
      <RentalRouter />
    </RentalProvider>
  );
}
