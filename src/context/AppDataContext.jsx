import { createContext, useContext, useMemo, useState } from 'react';

const AppDataContext = createContext(null);

const revenueSamples = {
  today: [32000, 36000, 41000, 38900, 45250, 48920],
  week: [210000, 224000, 233500, 240300, 251200, 263450, 271890],
  month: [820000, 846200, 873000, 901400, 932250, 964800, 993500, 1024200],
};

const createSummaryFromInvoices = (invoices) => {
  const totals = invoices.reduce(
    (acc, invoice) => {
      acc.revenue += invoice.total;
      acc.pending += invoice.status === 'Pending' ? invoice.dueAmount ?? invoice.total : 0;
      acc.count += 1;
      acc.today += invoice.isToday ? invoice.total : 0;
      return acc;
    },
    { revenue: 0, pending: 0, count: 0, today: 0 }
  );

  return {
    totalRevenue: totals.revenue,
    pendingDue: totals.pending,
    invoiceCount: totals.count,
    todayRevenue: totals.today,
  };
};

const baseInvoices = [];

const userAccounts = [
  {
    email: 'admin@opticalsuite.com',
    password: 'admin123',
    role: 'admin',
    name: 'Store Admin',
  },
  {
    email: 'cashier@opticalsuite.com',
    password: 'cashier123',
    role: 'cashier',
    name: 'Front Desk Cashier',
  },
];

const generateInvoiceId = () => `INV-${Math.floor(Math.random() * 9000 + 2100)}`;

export const AppDataProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [activeRange, setActiveRange] = useState('today');
  const [invoices, setInvoices] = useState(baseInvoices);
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('All');
  const [patientSearch, setPatientSearch] = useState('');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState('All');
  const [activityLog, setActivityLog] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [patients, setPatients] = useState([
    {
      id: 'PAT-101',
      name: 'Ravi Sharma',
      phone: '+91 98765 42100',
      lastVisit: '2025-08-21',
      prescription: 'SPH -1.25 / -1.50',
      due: 840,
      tags: ['Follow-up'],
    },
    {
      id: 'PAT-102',
      name: 'Neha Patel',
      phone: '+91 98234 78901',
      lastVisit: '2025-09-10',
      prescription: 'SPH -2.00 / -2.25',
      due: 0,
      tags: ['New'],
    },
    {
      id: 'PAT-103',
      name: 'Karan Singh',
      phone: '+91 98989 12345',
      lastVisit: '2025-09-18',
      prescription: 'SPH -0.75 / -1.00',
      due: 1540,
      tags: ['High-value'],
    },
    {
      id: 'PAT-104',
      name: 'Anita Desai',
      phone: '+91 99333 11999',
      lastVisit: '2025-07-30',
      prescription: 'SPH +1.25 / +1.00',
      due: 0,
      tags: ['Repeat'],
    },
  ]);

  const [inventory, setInventory] = useState([
    {
      id: 'INV-001',
      name: 'Ray-Ban RB3447 Round',
      sku: 'FRM-RB-3447',
      category: 'Frames',
      stock: 24,
      reorderLevel: 12,
      price: 4950,
      brand: 'Ray-Ban',
    },
    {
      id: 'INV-002',
      name: 'Oakley Crosslink',
      sku: 'FRM-OAK-210',
      category: 'Frames',
      stock: 8,
      reorderLevel: 15,
      price: 5500,
      brand: 'Oakley',
    },
    {
      id: 'INV-003',
      name: 'Acuvue Oasys 6 Pack',
      sku: 'LNS-ACV-006',
      category: 'Contact Lenses',
      stock: 42,
      reorderLevel: 25,
      price: 1250,
      brand: 'Johnson & Johnson',
    },
    {
      id: 'INV-004',
      name: 'ZEISS SmartLife Progressive',
      sku: 'LNS-ZEISS-PL',
      category: 'Spectacle Lenses',
      stock: 14,
      reorderLevel: 10,
      price: 8900,
      brand: 'ZEISS',
    },
  ]);

  const [appointments, setAppointments] = useState([
    {
      id: 'APT-01',
      patient: 'Ravi Sharma',
      time: '10:30 AM',
      service: 'Vision Test + Frames',
      status: 'In Progress',
    },
    {
      id: 'APT-02',
      patient: 'Neha Patel',
      time: '11:15 AM',
      service: 'Contact Lens Fitting',
      status: 'Waiting',
    },
    {
      id: 'APT-03',
      patient: 'Arjun Singh',
      time: '12:00 PM',
      service: 'Prescription Update',
      status: 'Completed',
    },
    {
      id: 'APT-04',
      patient: 'Pooja Verma',
      time: '12:45 PM',
      service: 'Frame Selection',
      status: 'Waiting',
    },
  ]);

  const filteredAppointments = useMemo(() => {
    if (appointmentStatusFilter === 'All') {
      return appointments;
    }

    return appointments.filter((appointment) => appointment.status === appointmentStatusFilter);
  }, [appointments, appointmentStatusFilter]);

  const patientSearchLower = patientSearch.trim().toLowerCase();
  const filteredPatients = useMemo(() => {
    if (!patientSearchLower) return patients;
    return patients.filter((patient) => {
      return (
        patient.name.toLowerCase().includes(patientSearchLower) ||
        patient.phone.toLowerCase().includes(patientSearchLower) ||
        patient.prescription.toLowerCase().includes(patientSearchLower)
      );
    });
  }, [patients, patientSearchLower]);

  const inventorySearchLower = inventorySearch.trim().toLowerCase();
  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchesSearch =
        !inventorySearchLower ||
        item.name.toLowerCase().includes(inventorySearchLower) ||
        item.sku.toLowerCase().includes(inventorySearchLower) ||
        item.brand.toLowerCase().includes(inventorySearchLower);

      const matchesCategory = inventoryCategory === 'All' || item.category === inventoryCategory;
      return matchesSearch && matchesCategory;
    });
  }, [inventory, inventorySearchLower, inventoryCategory]);

  const stats = useMemo(() => createSummaryFromInvoices(invoices), [invoices]);

  const login = async ({ email, password, remember }) => {
    setAuthError('');
    setAuthLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const matchedAccount = userAccounts.find(
      (account) => account.email === email.trim().toLowerCase() && account.password === password
    );

    if (matchedAccount) {
      setIsAuthenticated(true);
      setCurrentUser({ ...matchedAccount });
      setActivityLog((log) => [
        {
          id: `${Date.now()}`,
          description: `Login successful for ${matchedAccount.email}${remember ? ' (remembered)' : ''}`,
          amount: null,
          timestamp: new Date().toISOString(),
        },
        ...log,
      ]);
    } else {
      setAuthError('Invalid credentials. Use admin@opticalsuite.com or cashier@opticalsuite.com');
      setIsAuthenticated(false);
      setCurrentUser(null);
    }
    setAuthLoading(false);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const addPatient = (patient) => {
    setPatients((previous) => [patient, ...previous]);
    setActivityLog((log) => [
      {
        id: `${Date.now()}`,
        description: `New patient ${patient.name} registered`,
        amount: null,
        timestamp: new Date().toISOString(),
      },
      ...log,
    ]);
  };

  const recordPayment = (invoiceId) => {
    const paidAt = new Date().toISOString();
    setInvoices((previous) =>
      previous.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              status: 'Paid',
              dueAmount: 0,
              paidAt,
            }
          : invoice
      )
    );
    setActivityLog((log) => [
      {
        id: `${Date.now()}`,
        description: `Invoice ${invoiceId} marked as paid`,
        amount: null,
        timestamp: paidAt,
      },
      ...log,
    ]);
  };

  const createInvoice = ({
    patient,
    items,
    summary,
    paymentMode = 'Cash',
    paymentReference = '',
    status = 'Paid',
    notes = '',
  }) => {
    const now = new Date();
    const invoiceId = generateInvoiceId();
    const normalizedPatient =
      typeof patient === 'string'
        ? { name: patient }
        : patient ?? { name: 'Walk-in Customer' };

    const normalizedItems = (items ?? []).length
      ? items.map((item, index) => {
          const quantity = Number(item.quantity) || 1;
          const unitPrice = Number(item.unitPrice) || 0;
          const total = Number(item.total ?? unitPrice * quantity);
          return {
            id: item.id ?? `${invoiceId}-ITEM-${index + 1}`,
            name: item.name ?? `Item ${index + 1}`,
            quantity,
            unitPrice,
            total,
          };
        })
      : [
          {
            id: `${invoiceId}-ITEM-1`,
            name: 'Optical Sale',
            quantity: 1,
            unitPrice: summary?.total ?? 0,
            total: summary?.total ?? 0,
          },
        ];

    const subtotal = summary?.subtotal ?? normalizedItems.reduce((acc, item) => acc + item.total, 0);
    const taxRate = summary?.taxRate ?? 0.18;
    const taxAmount = summary?.taxAmount ?? Math.round(subtotal * taxRate);
    const total = summary?.total ?? subtotal + taxAmount;
    const timestamp = now.toISOString();
    const isToday = now.toDateString() === new Date().toDateString();

    const invoice = {
      id: invoiceId,
      patient: normalizedPatient.name,
      patientId: normalizedPatient.id ?? null,
      patientPhone: normalizedPatient.phone ?? '',
      patientEmail: normalizedPatient.email ?? '',
      patientAddress: normalizedPatient.address ?? '',
      items: normalizedItems,
      subtotal,
      taxRate,
      taxAmount,
      total,
      paymentMode,
      paymentReference,
      status,
      dueAmount: status === 'Pending' ? total : 0,
      timestamp,
      isToday,
      notes,
    };

    setInvoices((previous) => [invoice, ...previous]);
    setActivityLog((log) => [
      {
        id: `${Date.now()}`,
        description: `Invoice ${invoiceId} created for ${invoice.patient}`,
        amount: total,
        timestamp,
      },
      ...log,
    ]);

    return invoice;
  };

  const registerSale = ({ patient, total, items, paymentMode = 'UPI' }) => {
    const saleItems = items?.length
      ? items
      : [
          {
            name: 'Quick sale',
            quantity: 1,
            unitPrice: total,
            total,
          },
        ];

    return createInvoice({
      patient,
      items: saleItems,
      summary: {
        subtotal: total,
        taxRate: 0,
        taxAmount: 0,
        total,
      },
      paymentMode,
      status: 'Paid',
    });
  };

  const inventoryCategories = useMemo(() => ['All', ...new Set(inventory.map((item) => item.category))], [inventory]);

  const computedData = useMemo(
    () => ({
      stats,
      invoices,
      patients: filteredPatients,
      inventory: filteredInventory,
      appointments: filteredAppointments,
      activityLog,
      inventoryCategories,
      raw: {
        patients,
        inventory,
        appointments,
      },
    }),
    [
      stats,
      invoices,
      filteredPatients,
      filteredInventory,
      filteredAppointments,
      activityLog,
      inventoryCategories,
      patients,
      inventory,
      appointments,
    ]
  );

  const value = useMemo(
    () => ({
      isAuthenticated,
      authError,
      authLoading,
      login,
      logout,
      currentUser,
      addPatient,
      registerSale,
      createInvoice,
      recordPayment,
      findInvoice: (invoiceId) => invoices.find((invoice) => invoice.id === invoiceId) ?? null,
      setAppointmentStatusFilter,
      appointmentStatusFilter,
      setPatientSearch,
      patientSearch,
      setInventorySearch,
      inventorySearch,
      setInventoryCategory,
      inventoryCategory,
      activeRange,
      setActiveRange,
      revenueSamples,
      data: computedData,
      authHints: {
        admin: {
          email: userAccounts[0].email,
          password: userAccounts[0].password,
          role: userAccounts[0].role,
        },
        cashier: {
          email: userAccounts[1].email,
          password: userAccounts[1].password,
          role: userAccounts[1].role,
        },
      },
      inventoryCategories,
    }),
    [
      isAuthenticated,
      authError,
      authLoading,
      login,
      logout,
      addPatient,
      registerSale,
      recordPayment,
      appointmentStatusFilter,
      setAppointmentStatusFilter,
      patientSearch,
      setPatientSearch,
      inventorySearch,
      setInventorySearch,
      inventoryCategory,
      setInventoryCategory,
      activeRange,
      setActiveRange,
      computedData,
      inventoryCategories,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within AppDataProvider');
  }

  return context;
};
