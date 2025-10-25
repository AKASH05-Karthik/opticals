import { useEffect, useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext.jsx';

const statusFilters = ['All', 'Paid', 'Pending'];
const modeFilters = ['All', 'UPI', 'Cash', 'Card'];
const periodFilters = [
  { label: 'All time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: '7 days', value: 'week' },
  { label: '30 days', value: 'month' },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);

const generateInvoiceHtml = (invoice) => {
  const issueDate = new Date(invoice.timestamp).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const itemsRows = (invoice.items ?? [])
    .map(
      (item, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${formatCurrency(item.unitPrice)}</td>
            <td>${formatCurrency(item.total)}</td>
          </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>${invoice.id} - Optical Suite Invoice</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; margin: 0; padding: 32px; background: #f9fafb; }
        .invoice { max-width: 760px; margin: auto; background: white; padding: 32px; border-radius: 24px; box-shadow: 0 20px 40px rgba(15, 23, 42, 0.08); }
        header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
        h1 { font-size: 24px; margin: 0; }
        .meta { font-size: 13px; color: #6b7280; }
        section { margin-bottom: 32px; }
        table { width: 100%; border-collapse: collapse; }
        table thead tr { background: #f3f4f6; }
        th, td { padding: 12px 16px; text-align: left; font-size: 14px; }
        tbody tr:nth-child(every) { background: #f9fafb; }
        .totals { margin-left: auto; width: 260px; }
        .totals tr td { padding: 8px 0; }
        .totals tr td:last-child { text-align: right; }
        .badge { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 9999px; }
        .badge.paid { background: #ecfdf5; color: #047857; }
        .badge.pending { background: #fff7ed; color: #c2410c; }
        footer { font-size: 12px; color: #9ca3af; text-align: center; margin-top: 24px; }
        .notes { font-size: 13px; color: #4b5563; background: #f9fafb; padding: 16px; border-radius: 16px; }
        @media print {
          body { background: white; padding: 0; }
          .invoice { box-shadow: none; border-radius: 0; }
        }
      </style>
    </head>
    <body>
      <div class="invoice">
        <header>
          <div>
            <h1>Optical Suite</h1>
            <p class="meta">Akash Opticals • Billing & CRM</p>
          </div>
          <div style="text-align: right">
            <p class="meta">Invoice ID</p>
            <p style="font-size: 18px; font-weight: 600">${invoice.id}</p>
            <p class="meta">Issued ${issueDate}</p>
            <span class="badge ${invoice.status === 'Paid' ? 'paid' : 'pending'}">${invoice.status}</span>
          </div>
        </header>

        <section>
          <h2 style="font-size: 16px; margin-bottom: 12px;">Billed to</h2>
          <p style="font-size: 15px; font-weight: 600;">${invoice.patient}</p>
          ${invoice.patientPhone ? `<p style="font-size: 13px; color: #6b7280;">Phone: ${invoice.patientPhone}</p>` : ''}
          ${invoice.patientEmail ? `<p style="font-size: 13px; color: #6b7280;">Email: ${invoice.patientEmail}</p>` : ''}
          ${invoice.patientAddress ? `<p style="font-size: 13px; color: #6b7280;">${invoice.patientAddress}</p>` : ''}
        </section>

        <section>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>
        </section>

        <section style="display: flex; justify-content: flex-end;">
          <table class="totals">
            <tbody>
              <tr>
                <td>Subtotal</td>
                <td>${formatCurrency(invoice.subtotal)}</td>
              </tr>
              <tr>
                <td>Tax (${Math.round((invoice.taxRate ?? 0) * 100)}%)</td>
                <td>${formatCurrency(invoice.taxAmount ?? 0)}</td>
              </tr>
              <tr>
                <td style="font-weight: 600;">Grand Total</td>
                <td style="font-weight: 600;">${formatCurrency(invoice.total)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section>
          <h3 style="font-size: 14px; margin-bottom: 8px;">Payment details</h3>
          <p style="font-size: 13px; color: #4b5563;">Mode: ${invoice.paymentMode}${invoice.paymentReference ? ` • Ref: ${invoice.paymentReference}` : ''}</p>
          ${invoice.notes ? `<div class="notes"><strong>Notes:</strong><br/>${invoice.notes}</div>` : ''}
        </section>

        <footer>
          Thank you for trusting Akash Opticals. For queries, reach out at support@akashopticals.in
        </footer>
      </div>
    </body>
  </html>`;
};

const isWithinPeriod = (timestamp, period) => {
  if (period === 'all') return true;
  const date = new Date(timestamp);
  const now = new Date();
  if (period === 'today') {
    return date.toDateString() === now.toDateString();
  }
  if (period === 'week') {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 6);
    return date >= sevenDaysAgo;
  }
  if (period === 'month') {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 29);
    return date >= thirtyDaysAgo;
  }
  return true;
};

const BillingHistoryPage = () => {
  const {
    data: { invoices },
  } = useAppData();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

  const filteredInvoices = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return invoices
      .filter((invoice) => {
        if (statusFilter !== 'All' && invoice.status !== statusFilter) {
          return false;
        }
        if (modeFilter !== 'All' && invoice.paymentMode !== modeFilter) {
          return false;
        }
        if (!isWithinPeriod(invoice.timestamp, periodFilter)) {
          return false;
        }
        if (!normalizedSearch) {
          return true;
        }
        return (
          invoice.id.toLowerCase().includes(normalizedSearch) ||
          invoice.patient.toLowerCase().includes(normalizedSearch) ||
          (invoice.paymentReference ?? '').toLowerCase().includes(normalizedSearch)
        );
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [invoices, statusFilter, modeFilter, periodFilter, searchQuery]);

  const totals = useMemo(() => {
    return filteredInvoices.reduce(
      (accumulator, invoice) => {
        accumulator.count += 1;
        accumulator.totalAmount += invoice.total;
        if (invoice.status === 'Paid') {
          accumulator.paidCount += 1;
          accumulator.paidAmount += invoice.total;
        } else {
          accumulator.pendingCount += 1;
          accumulator.pendingAmount += invoice.dueAmount ?? invoice.total;
        }
        return accumulator;
      },
      {
        count: 0,
        totalAmount: 0,
        paidCount: 0,
        paidAmount: 0,
        pendingCount: 0,
        pendingAmount: 0,
      }
    );
  }, [filteredInvoices]);

  const [selectedInvoice, setSelectedInvoice] = useState(null);

  useEffect(() => {
    if (!filteredInvoices.length) {
      setSelectedInvoice(null);
      return;
    }
    const nextSelected =
      filteredInvoices.find((invoice) => invoice.id === selectedInvoiceId) ?? filteredInvoices[0];
    setSelectedInvoice(nextSelected);
    setSelectedInvoiceId(nextSelected.id);
  }, [filteredInvoices, selectedInvoiceId]);

  const handleDownload = () => {
    if (!selectedInvoice) return;
    const html = generateInvoiceHtml(selectedInvoice);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedInvoice.id}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!selectedInvoice) return;
    const html = generateInvoiceHtml(selectedInvoice);
    const printWindow = window.open('', 'PRINT', 'width=900,height=650');
    if (!printWindow) return;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">Billing history</h2>
            <p className="text-sm text-neutral-500">Track all invoices, payment confirmations, and pending dues in one place.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by invoice ID, patient, or reference"
              className="h-11 w-64 rounded-xl border border-neutral-200 px-4 text-sm text-neutral-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex gap-2 rounded-xl bg-neutral-100 p-1 text-xs font-semibold text-neutral-600">
              {periodFilters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setPeriodFilter(filter.value)}
                  className={`rounded-full px-3 py-2 transition ${
                    periodFilter === filter.value ? 'bg-white text-primary shadow-sm shadow-primary/20' : ''
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <div className="flex gap-2 rounded-full bg-neutral-100 p-1 text-xs font-semibold text-neutral-600">
            {statusFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`rounded-full px-4 py-2 transition ${
                  statusFilter === filter ? 'bg-white text-primary shadow-sm shadow-primary/20' : ''
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
          <div className="flex gap-2 rounded-full bg-neutral-100 p-1 text-xs font-semibold text-neutral-600">
            {modeFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => setModeFilter(filter)}
                className={`rounded-full px-4 py-2 transition ${
                  modeFilter === filter ? 'bg-white text-primary shadow-sm shadow-primary/20' : ''
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr,1fr]">
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-primary/5">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Invoices</p>
              <p className="mt-2 text-2xl font-semibold text-neutral-900">{totals.count}</p>
              <p className="mt-1 text-xs text-neutral-500">Across selected filters</p>
            </div>
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-primary/5">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Paid</p>
              <p className="mt-2 text-2xl font-semibold text-neutral-900">{totals.paidCount}</p>
              <p className="mt-1 text-xs text-emerald-500">Collections {formatCurrency(totals.paidAmount)}</p>
            </div>
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-primary/5">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Pending</p>
              <p className={`mt-2 text-2xl font-semibold ${totals.pendingCount ? 'text-amber-600' : 'text-neutral-900'}`}>
                {totals.pendingCount}
              </p>
              <p className="mt-1 text-xs text-amber-500">Dues {formatCurrency(totals.pendingAmount)}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white shadow-sm shadow-primary/5">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4 text-sm font-semibold text-neutral-500">
              <span>Invoice</span>
              <span className="hidden w-40 text-right md:inline">Total</span>
            </div>
            <div className="max-h-[520px] overflow-y-auto">
              {filteredInvoices.length ? (
                filteredInvoices.map((invoice) => {
                  const isActive = selectedInvoice?.id === invoice.id;
                  return (
                    <button
                      key={invoice.id}
                      onClick={() => setSelectedInvoiceId(invoice.id)}
                      className={`flex w-full flex-col gap-2 border-b border-neutral-100 px-6 py-5 text-left transition last:border-b-0 md:flex-row md:items-center md:justify-between ${
                        isActive ? 'bg-primary/5' : 'hover:bg-neutral-50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-neutral-900">#{invoice.id}</p>
                        <p className="mt-1 text-xs text-neutral-500">
                          {invoice.patient} • {new Date(invoice.timestamp).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase">
                          <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-500">{invoice.paymentMode}</span>
                          <span
                            className={`rounded-full px-3 py-1 ${
                              invoice.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-600'
                                : 'bg-amber-100 text-amber-600'
                            }`}
                          >
                            {invoice.status}
                          </span>
                          {invoice.paymentReference && (
                            <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-500">{invoice.paymentReference}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-neutral-900 md:w-40 md:justify-end">
                        <span>{formatCurrency(invoice.total)}</span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="flex h-48 flex-col items-center justify-center gap-2 px-6 text-center text-sm text-neutral-500">
                  <p>No invoices found for the selected filters.</p>
                  <p className="text-xs text-neutral-400">Adjust filters or create a new bill from the Billing screen.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            {selectedInvoice ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-500">Invoice selected</p>
                    <h3 className="mt-1 text-xl font-semibold text-neutral-900">{selectedInvoice.patient}</h3>
                    <p className="text-xs text-neutral-500">
                      {new Date(selectedInvoice.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                      selectedInvoice.status === 'Paid'
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {selectedInvoice.status}
                  </span>
                </div>

                <div className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-900">Invoice ID</span>
                    <span>#{selectedInvoice.id}</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs text-neutral-500">
                    <span>Payment mode: {selectedInvoice.paymentMode}</span>
                    {selectedInvoice.paymentReference && <span>Reference: {selectedInvoice.paymentReference}</span>}
                    {selectedInvoice.notes && <span>Notes: {selectedInvoice.notes}</span>}
                  </div>
                </div>

                <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-100">
                  {(selectedInvoice.items ?? []).map((item, index) => (
                    <div key={`${item.id ?? item.name}-${index}`} className="flex items-center justify-between px-4 py-3 text-sm text-neutral-600">
                      <div>
                        <p className="font-semibold text-neutral-900">{item.name}</p>
                        <p className="text-xs text-neutral-400">Qty {item.quantity}</p>
                      </div>
                      <span className="font-semibold text-neutral-900">{formatCurrency(item.total)}</span>
                    </div>
                  ))}
                  {!selectedInvoice.items?.length && (
                    <div className="px-4 py-3 text-xs text-neutral-400">No line items recorded.</div>
                  )}
                </div>

                <div className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-neutral-900">{formatCurrency(selectedInvoice.subtotal)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span>Tax ({Math.round((selectedInvoice.taxRate ?? 0) * 100)}%)</span>
                    <span className="font-semibold text-neutral-900">{formatCurrency(selectedInvoice.taxAmount ?? 0)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-900">
                    <span>Total</span>
                    <span>{formatCurrency(selectedInvoice.total)}</span>
                  </div>
                  {selectedInvoice.dueAmount ? (
                    <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-600">
                      Pending amount: {formatCurrency(selectedInvoice.dueAmount)}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleDownload}
                    className="w-full rounded-full border border-neutral-200 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100"
                  >
                    Download invoice
                  </button>
                  <button
                    onClick={handlePrint}
                    className="w-full rounded-full border border-neutral-200 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100"
                  >
                    Print receipt
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-neutral-500">
                <p>Select an invoice to review payment details.</p>
                <p className="text-xs text-neutral-400">Use the filters on the left to narrow down the list.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingHistoryPage;
