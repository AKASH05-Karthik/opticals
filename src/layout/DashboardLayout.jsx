import { Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import DashboardHome from '../pages/DashboardHome.jsx';
import BillingPage from '../pages/BillingPage.jsx';
import BillingHistoryPage from '../pages/BillingHistoryPage.jsx';
import PatientsPage from '../pages/PatientsPage.jsx';
import InventoryPage from '../pages/InventoryPage.jsx';
import ReportsPage from '../pages/ReportsPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import { useAppData } from '../context/AppDataContext.jsx';

const DashboardShell = () => {
  const { currentUser } = useAppData();
  const location = useLocation();
  const navigate = useNavigate();
  const navigation = useMemo(() => {
    if (currentUser?.role === 'cashier') {
      return [
        { label: 'Billing', to: '/dashboard/billing' },
        { label: 'Billing History', to: '/dashboard/billing/history' },
      ];
    }
    return [
      { label: 'Overview', to: '/dashboard', end: true },
      { label: 'Billing History', to: '/dashboard/billing/history' },
      { label: 'Patients', to: '/dashboard/patients' },
      { label: 'Inventory', to: '/dashboard/inventory' },
      { label: 'Reports', to: '/dashboard/reports' },
      { label: 'Settings', to: '/dashboard/settings' },
    ];
  }, [currentUser?.role]);
  const {
    logout,
    registerSale,
    setPatientSearch,
    setInventorySearch,
    setAppointmentStatusFilter,
    appointmentStatusFilter,
    setActiveRange,
    activeRange,
  } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!currentUser) return;

    if (currentUser.role === 'cashier') {
      const allowedPaths = navigation.map((item) => item.to);
      const hasAccess = allowedPaths.some((path) => {
        if (path === '/dashboard') {
          return location.pathname === '/dashboard' || location.pathname === '/dashboard/';
        }
        return location.pathname === path || location.pathname.startsWith(`${path}/`);
      });
      if (!hasAccess) {
        navigate(navigation[0]?.to ?? '/dashboard/billing', { replace: true });
      }
      return;
    }

    if (currentUser.role === 'admin') {
      const billingPath = '/dashboard/billing';
      if (location.pathname === billingPath || location.pathname.startsWith(`${billingPath}/`) ) {
        navigate('/dashboard/billing/history', { replace: true });
      }
    }
  }, [currentUser, location.pathname, navigate, navigation]);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    setPatientSearch(value);
    setInventorySearch(value);
  };

  const handleQuickInvoice = () => {
    navigate('/dashboard/billing', {
      state: {
        billingPreset: {
          patientMode: 'custom',
          customPatient: { name: 'Walk-in Customer' },
          items: [],
          paymentMode: 'Cash',
          paymentStatus: 'Paid',
          notes: '',
          gotoStep: 0,
        },
      },
    });
  };

  const handleAddPatient = () => {
    navigate('/dashboard/patients');
  };

  return (
    <div className="min-h-screen bg-neutral-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 flex-col border-r border-neutral-200 bg-white/70 backdrop-blur lg:flex">
          <div className="flex items-center gap-3 border-b border-neutral-200 px-6 py-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-2xl font-bold text-primary">
              OS
            </div>
            <div>
              <p className="text-lg font-semibold text-neutral-900">Optical Suite</p>
              <p className="text-sm text-neutral-500">Billing & CRM</p>
            </div>
          </div>
          <nav className="flex flex-1 flex-col gap-1 px-4 py-6 text-sm font-medium">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-3 transition ${
                    isActive
                      ? 'bg-primary text-white shadow-sm shadow-primary/20'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                  }`
                }
              >
                <span>{item.label}</span>
                <span className="text-xs uppercase tracking-wide">{'\u00b7'}</span>
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-neutral-200 px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary text-white"></div>
              <div>
                <p className="text-sm font-semibold text-neutral-900">{currentUser?.name ?? 'Akash Opticals'}</p>
                <p className="text-xs text-neutral-500">{currentUser?.role === 'cashier' ? 'Cashier' : 'Administrator'}</p>
              </div>
              <button
                onClick={logout}
                className="ml-auto rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="flex flex-col gap-4 border-b border-neutral-200 bg-white/70 p-6 backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-neutral-900">Welcome back 👋</h1>
                <p className="text-sm text-neutral-500">Track your optical store performance and manage your billing workflow.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {currentUser?.role === 'cashier' && (
                  <button
                    onClick={handleQuickInvoice}
                    className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
                  >
                    Quick Invoice
                  </button>
                )}
                {currentUser?.role !== 'cashier' && (
                  <button
                    onClick={handleAddPatient}
                    className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
                  >
                    New Patient
                  </button>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="h-5 w-5 text-neutral-400"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m21 21-5.197-5.197M17.25 10.5a6.75 6.75 0 1 1-13.5 0 6.75 6.75 0 0 1 13.5 0Z"
                  />
                </svg>
                <input
                  type="search"
                  placeholder="Search patients, invoices, inventory..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-400"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </div>
              {currentUser?.role !== 'cashier' && (
                <div className="flex items-center gap-3">
                  <button className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100">
                    <span className="text-lg">?</span>
                  </button>
                  <button className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100">
                    <span className="text-lg">🔔</span>
                  </button>
                </div>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-neutral-100 p-6">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
              {currentUser?.role !== 'cashier' && (
                <div className="flex flex-wrap gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-xs font-semibold text-neutral-500">
                  <div className="flex flex-wrap gap-2">
                    {['today', 'week', 'month'].map((range) => (
                      <button
                        key={range}
                        onClick={() => setActiveRange(range)}
                        className={`rounded-full px-3 py-1 capitalize transition ${
                          activeRange === range
                            ? 'bg-primary text-white shadow-sm shadow-primary/40'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                  <div className="ml-auto flex flex-wrap gap-2">
                    {['All', 'Waiting', 'In Progress', 'Completed'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setAppointmentStatusFilter(status)}
                        className={`rounded-full px-3 py-1 text-xs transition ${
                          appointmentStatusFilter === status
                            ? 'bg-emerald-100 text-emerald-600'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <Routes>
                <Route index element={<DashboardHome />} />
                <Route
                  path="billing"
                  element={currentUser?.role === 'cashier' ? <BillingPage /> : <Navigate to="/dashboard/billing/history" replace />}
                />
                <Route path="billing/history" element={<BillingHistoryPage />} />
                <Route path="patients" element={<PatientsPage />} />
                <Route path="inventory" element={<InventoryPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Routes>
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

const DashboardLayout = (props) => {
  return <DashboardShell {...props} />;
};

export default DashboardLayout;
