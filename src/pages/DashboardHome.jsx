import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const percentageFormatter = (current, previous) => {
  if (!previous) return '0%';
  const delta = ((current - previous) / previous) * 100;
  const rounded = Math.abs(delta).toFixed(1);
  return `${delta >= 0 ? '+' : '-'}${rounded}%`;
};

const DashboardHome = () => {
  const navigate = useNavigate();
  const { data, revenueSamples, activeRange, registerSale, recordPayment } = useAppData();
  const { stats, invoices, appointments, inventory, activityLog } = data;

  const rangeSeries = revenueSamples[activeRange] ?? [];
  const latestRangeValue = rangeSeries.at(-1) ?? 0;
  const previousRangeValue = rangeSeries.at(-2) ?? latestRangeValue;

  const summaryCards = useMemo(
    () => [
      {
        title: "Today's Revenue",
        value: currencyFormatter.format(stats.todayRevenue),
        change: percentageFormatter(stats.todayRevenue, stats.todayRevenue - 3500),
        descriptor: 'Live collections recorded today',
        tone: 'positive',
      },
      {
        title: 'Total Revenue',
        value: currencyFormatter.format(stats.totalRevenue),
        change: percentageFormatter(stats.totalRevenue, stats.totalRevenue - 48000),
        descriptor: 'All-time sales captured',
        tone: 'positive',
      },
      {
        title: 'Outstanding Dues',
        value: currencyFormatter.format(stats.pendingDue),
        change: `${invoices.filter((invoice) => invoice.status === 'Pending').length} pending invoices`,
        descriptor: 'Follow-up required',
        tone: stats.pendingDue ? 'warning' : 'positive',
      },
      {
        title: 'Invoices This Week',
        value: `${stats.invoiceCount}`,
        change: percentageFormatter(rangeSeries.length * 1000, previousRangeValue),
        descriptor: 'New bills generated',
        tone: 'neutral',
      },
    ],
    [stats, invoices, rangeSeries, previousRangeValue]
  );

  const lowStockItems = useMemo(
    () =>
      inventory
        .filter((item) => item.stock <= item.reorderLevel)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 4),
    [inventory]
  );

  const pendingInvoices = useMemo(
    () => invoices.filter((invoice) => invoice.status === 'Pending').slice(0, 4),
    [invoices]
  );

  const recentInvoices = useMemo(() => invoices.slice(0, 5), [invoices]);

  const appointmentStats = useMemo(() => {
    const groups = appointments.reduce(
      (accumulator, appointment) => {
        accumulator[appointment.status] = (accumulator[appointment.status] ?? 0) + 1;
        return accumulator;
      },
      {}
    );
    return groups;
  }, [appointments]);

  const shortcutActions = [
    {
      label: 'New Invoice',
      description: 'Create a POS invoice',
      icon: '🧾',
      action: () =>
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
        }),
    },
    {
      label: 'Add Patient',
      description: 'Register new customer',
      icon: '👤',
      action: () => navigate('/dashboard/patients'),
    },
    {
      label: 'Scan Product',
      description: 'Jump to inventory',
      icon: '📷',
      action: () => navigate('/dashboard/inventory'),
    },
    {
      label: 'Collect Payment',
      description: 'Record dues settlement',
      icon: '💳',
      action: () => {
        const target = pendingInvoices.at(0);
        if (target) recordPayment(target.id);
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-primary/5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-neutral-500">{card.title}</p>
              <span
                className={`text-xs font-semibold ${
                  card.tone === 'positive'
                    ? 'text-emerald-500'
                    : card.tone === 'warning'
                    ? 'text-amber-500'
                    : 'text-neutral-500'
                }`}
              >
                {card.change}
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold text-neutral-900">{card.value}</p>
            <p className="text-xs text-neutral-500">{card.descriptor}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-neutral-900">Billing Overview</h3>
            <p className="text-xs font-medium text-neutral-500">
              {activeRange === 'today' ? 'Live sales capture' : activeRange === 'week' ? 'Weekly trend' : 'Monthly performance'}
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {shortcutActions.map((shortcut) => (
              <button
                key={shortcut.label}
                onClick={shortcut.action}
                className="flex items-center gap-4 rounded-2xl border border-neutral-200 p-4 text-left transition hover:border-primary/40 hover:shadow-sm"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-xl">
                  {shortcut.icon}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-neutral-900">{shortcut.label}</span>
                  <span className="block text-xs text-neutral-500">{shortcut.description}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-[3fr,2fr]">
            <div className="rounded-2xl bg-neutral-50 p-5">
              <p className="text-sm font-semibold text-neutral-700">Sales Trend ({activeRange})</p>
              <div className="mt-3 flex h-32 items-end gap-1 rounded-xl bg-white/70 p-3 shadow-inner">
                {rangeSeries.map((point, index) => {
                  const height = Math.max(12, (point / (latestRangeValue || 1)) * 100);
                  return (
                    <div
                      key={`${point}-${index}`}
                      className="flex-1 rounded-full bg-primary/70"
                      style={{ height: `${height}%` }}
                    />
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-neutral-500">{percentageFormatter(latestRangeValue, previousRangeValue)} vs previous period.</p>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-5">
              <p className="text-sm font-semibold text-neutral-700">Payment Mix (Top Invoices)</p>
              <div className="mt-3 grid gap-3">
                {['UPI', 'Cash', 'Card'].map((mode) => {
                  const totalForMode = invoices
                    .filter((invoice) => invoice.paymentMode === mode)
                    .reduce((accumulator, invoice) => accumulator + invoice.total, 0);
                  const percentage = stats.totalRevenue ? Math.round((totalForMode / stats.totalRevenue) * 100) : 0;
                  return (
                    <div key={mode} className="flex items-center gap-3">
                      <span className="w-16 text-xs font-semibold text-neutral-500">{mode}</span>
                      <div className="h-2 flex-1 rounded-full bg-neutral-200">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
                      </div>
                      <span className="w-12 text-right text-xs font-semibold text-neutral-500">{percentage}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <h3 className="text-lg font-semibold text-neutral-900">Inventory Alerts</h3>
            <div className="mt-4 space-y-3">
              {lowStockItems.map((item) => (
                <div key={item.id} className="flex items-start justify-between rounded-2xl bg-neutral-50 p-4">
                  <div>
                    <p className="font-semibold text-neutral-900">{item.name}</p>
                    <p className="text-xs text-neutral-500">SKU: {item.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-amber-500">{item.stock} in stock</p>
                    <p className="text-xs text-neutral-500">Reorder at {item.reorderLevel}</p>
                  </div>
                </div>
              ))}
              {!lowStockItems.length && (
                <p className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-500">All inventory levels look healthy.</p>
              )}
            </div>
            <button
              onClick={() => navigate('/dashboard/inventory')}
              className="mt-4 w-full rounded-xl border border-primary/40 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10"
            >
              Manage inventory
            </button>
          </div>
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <h3 className="text-lg font-semibold text-neutral-900">Recent Transactions</h3>
            <div className="mt-4 space-y-3">
              {recentInvoices.map((invoice) => (
                <div key={invoice.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-neutral-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">#{invoice.id}</p>
                    <p className="text-xs text-neutral-500">{invoice.patient}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-neutral-900">{currencyFormatter.format(invoice.total)}</p>
                    <p className="text-xs text-neutral-500">{invoice.paymentMode} • {invoice.status}</p>
                  </div>
                  {invoice.status === 'Pending' && (
                    <button
                      onClick={() => recordPayment(invoice.id)}
                      className="rounded-full border border-primary/40 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
                    >
                      Mark paid
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[3fr,2fr]">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-neutral-900">Appointment Queue</h3>
            <div className="flex gap-2 text-xs text-neutral-500">
              {Object.entries(appointmentStats).map(([status, count]) => (
                <span key={status} className="rounded-full bg-neutral-100 px-3 py-1">
                  {status}: {count}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 divide-y divide-neutral-200">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-neutral-900">{appointment.patient}</p>
                  <p className="text-xs text-neutral-500">{appointment.service}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-sm font-medium text-neutral-500">{appointment.time}</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      appointment.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-600'
                        : appointment.status === 'In Progress'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {appointment.status}
                  </span>
                </div>
              </div>
            ))}
            {!appointments.length && <p className="py-6 text-sm text-neutral-500">No appointments scheduled for the selected filter.</p>}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <h3 className="text-lg font-semibold text-neutral-900">Daily Highlights</h3>
            <div className="mt-4 space-y-3 text-sm text-neutral-600">
              <div className="rounded-2xl bg-neutral-50 p-4">
                <p className="text-sm font-semibold text-neutral-700">Top Payment Mode</p>
                <p className="text-xs text-neutral-500">{(() => {
                  const modeTotals = invoices.reduce((accumulator, invoice) => {
                    accumulator[invoice.paymentMode] = (accumulator[invoice.paymentMode] ?? 0) + invoice.total;
                    return accumulator;
                  }, {});
                  const top = Object.entries(modeTotals).sort((a, b) => b[1] - a[1])[0];
                  return top ? `${top[0]} leads with ${currencyFormatter.format(top[1])}` : 'No invoice data yet.';
                })()}</p>
              </div>
              <div className="rounded-2xl bg-neutral-50 p-4">
                <p className="text-sm font-semibold text-neutral-700">Pending Follow-ups</p>
                <p className="text-xs text-neutral-500">{pendingInvoices.length} invoices awaiting payment confirmation.</p>
              </div>
              <div className="rounded-2xl bg-neutral-50 p-4">
                <p className="text-sm font-semibold text-neutral-700">Low Stock SKUs</p>
                <p className="text-xs text-neutral-500">{lowStockItems.length ? lowStockItems.map((item) => item.sku).join(', ') : 'None'}.</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <h3 className="text-lg font-semibold text-neutral-900">Activity Log</h3>
            <div className="mt-4 space-y-3 text-sm text-neutral-600">
              {activityLog.slice(0, 6).map((entry) => (
                <div key={entry.id} className="flex flex-col rounded-2xl bg-neutral-50 p-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold text-neutral-900">{entry.description}</p>
                    <p className="text-xs text-neutral-500">{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  {entry.amount && (
                    <span className="mt-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary md:mt-0">
                      {currencyFormatter.format(entry.amount)}
                    </span>
                  )}
                </div>
              ))}
              {!activityLog.length && <p className="rounded-2xl bg-neutral-50 p-4 text-xs text-neutral-500">Recent actions will appear here.</p>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardHome;
