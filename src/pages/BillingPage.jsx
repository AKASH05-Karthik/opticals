import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';

const paymentModes = ['Cash', 'UPI', 'Card'];
const paymentStatuses = ['Paid', 'Pending'];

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

  const itemsRows = invoice.items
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
                <td>Tax (${Math.round(invoice.taxRate * 100)}%)</td>
                <td>${formatCurrency(invoice.taxAmount)}</td>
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

const BillingPage = () => {
  const { data, createInvoice } = useAppData();
  const patients = data.raw?.patients ?? [];
  const inventory = data.raw?.inventory ?? [];

  const location = useLocation();
  const navigate = useNavigate();
  const presetHydratedRef = useRef(false);

  const [step, setStep] = useState(0);
  const [patientMode, setPatientMode] = useState('existing');
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');
  const [customPatient, setCustomPatient] = useState({ name: '', phone: '', email: '', address: '' });
  const [items, setItems] = useState([]);
  const [inventorySelection, setInventorySelection] = useState('');
  const [inventoryQuantity, setInventoryQuantity] = useState(1);
  const [taxRate, setTaxRate] = useState(0.18);
  const [notes, setNotes] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [paymentReference, setPaymentReference] = useState('');
  const [completedInvoice, setCompletedInvoice] = useState(null);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (patientMode === 'existing' && selectedPatientId && !patients.some((patient) => patient.id === selectedPatientId)) {
      setSelectedPatientId(patients[0]?.id ?? '');
    }
  }, [patientMode, patients, selectedPatientId]);

  useEffect(() => {
    if (!inventory.length) {
      setInventorySelection('');
      return;
    }

    setInventorySelection((current) => {
      const hasCurrent = current && inventory.some((product) => product.id === current);
      if (hasCurrent) {
        return current;
      }
      return inventory[0]?.id ?? '';
    });
  }, [inventory]);

  useEffect(() => {
    const preset = location.state?.billingPreset;
    if (!preset || presetHydratedRef.current) {
      return;
    }

    presetHydratedRef.current = true;

    const {
      patientMode: presetMode,
      patientId: presetPatientId,
      patient: presetPatient,
      customPatient: presetCustomPatient,
      items: presetItems,
      paymentMode: presetPaymentMode,
      paymentStatus: presetPaymentStatus,
      paymentReference: presetPaymentReference,
      notes: presetNotes,
      taxRate: presetTaxRate,
      gotoStep,
    } = preset;

    const resolvedMode = presetMode ?? (presetPatientId || presetPatient?.id ? 'existing' : presetCustomPatient ? 'custom' : patientMode);
    setPatientMode(resolvedMode);

    if (resolvedMode === 'existing') {
      if (presetPatientId) {
        setSelectedPatientId(presetPatientId);
      } else if (presetPatient?.id) {
        setSelectedPatientId(presetPatient.id);
      } else if (!selectedPatientId && patients[0]?.id) {
        setSelectedPatientId(patients[0].id);
      }
    } else {
      const fallbackPatient = {
        name: 'Walk-in Customer',
        phone: '',
        email: '',
        address: '',
      };
      setCustomPatient((previous) => ({
        ...fallbackPatient,
        ...previous,
        ...(typeof presetPatient === 'object' ? presetPatient : {}),
        ...(presetCustomPatient ?? {}),
      }));
    }

    if (Array.isArray(presetItems) && presetItems.length) {
      setItems(
        presetItems.map((item, index) => {
          const quantity = Math.max(1, Number(item.quantity) || 1);
          const unitPrice = Number(item.unitPrice) || 0;
          const total = Number(item.total ?? quantity * unitPrice);
          return {
            id: item.id ?? `preset-item-${index}-${Date.now()}`,
            inventoryId: item.inventoryId ?? '',
            name: item.name ?? `Item ${index + 1}`,
            quantity,
            unitPrice,
            total,
          };
        })
      );
    }

    if (typeof presetTaxRate === 'number' && !Number.isNaN(presetTaxRate)) {
      setTaxRate(presetTaxRate);
    }

    if (typeof presetNotes === 'string') {
      setNotes(presetNotes);
    }

    if (presetPaymentMode) {
      setPaymentMode(presetPaymentMode);
    }

    if (presetPaymentStatus) {
      setPaymentStatus(presetPaymentStatus);
    }

    if (presetPaymentReference) {
      setPaymentReference(presetPaymentReference);
    }

    if (typeof gotoStep === 'number' && gotoStep >= 0 && gotoStep <= 2) {
      setStep(gotoStep);
    }

    setValidationError('');

    navigate(location.pathname, { replace: true });
  }, [location, navigate, patientMode, patients, selectedPatientId]);

  const selectedPatient = useMemo(() => {
    if (patientMode === 'existing') {
      return patients.find((patient) => patient.id === selectedPatientId) ?? null;
    }

    if (!customPatient.name.trim()) {
      return null;
    }

    return customPatient;
  }, [patientMode, patients, selectedPatientId, customPatient]);

  const subtotal = useMemo(() => items.reduce((accumulator, item) => accumulator + item.total, 0), [items]);
  const taxAmount = useMemo(() => Math.round(subtotal * taxRate * 100) / 100, [subtotal, taxRate]);
  const total = useMemo(() => Math.round((subtotal + taxAmount) * 100) / 100, [subtotal, taxAmount]);
  const canProceedToPayment = Boolean(selectedPatient) && items.length > 0;

  const handleAddItem = () => {
    const product = inventory.find((entry) => entry.id === inventorySelection);
    if (!product) {
      setValidationError('Select an item from inventory before adding to the bill.');
      return;
    }

    const quantity = Math.max(1, Number(inventoryQuantity) || 1);

    setItems((previous) => {
      const existingIndex = previous.findIndex((line) => line.inventoryId === product.id);
      if (existingIndex >= 0) {
        const updated = [...previous];
        const existing = updated[existingIndex];
        const nextQuantity = existing.quantity + quantity;
        updated[existingIndex] = {
          ...existing,
          quantity: nextQuantity,
          total: nextQuantity * existing.unitPrice,
        };
        return updated;
      }

      return [
        ...previous,
        {
          id: `${product.id}-${Date.now()}`,
          inventoryId: product.id,
          name: product.name,
          quantity,
          unitPrice: product.price,
          total: quantity * product.price,
        },
      ];
    });

    setInventorySelection('');
    setInventoryQuantity(1);
    setValidationError('');
  };

  const handleQuantityChange = (lineId, quantity) => {
    const nextQuantity = Math.max(1, Number(quantity) || 1);
    setItems((previous) =>
      previous.map((item) =>
        item.id === lineId
          ? {
              ...item,
              quantity: nextQuantity,
              total: nextQuantity * item.unitPrice,
            }
          : item
      )
    );
  };

  const handleRemoveItem = (lineId) => {
    setItems((previous) => previous.filter((item) => item.id !== lineId));
  };

  const handleProceedToPayment = () => {
    if (!selectedPatient) {
      setValidationError('Select an existing patient or enter customer details.');
      return;
    }

    if (!items.length) {
      setValidationError('Add at least one item to generate the invoice.');
      return;
    }

    setValidationError('');
    setStep(1);
  };

  const handleConfirmPayment = () => {
    const invoice = createInvoice({
      patient: selectedPatient,
      items: items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
      })),
      summary: {
        subtotal,
        taxRate,
        taxAmount,
        total,
      },
      paymentMode,
      paymentReference,
      status: paymentStatus,
      notes,
    });

    setCompletedInvoice(invoice);
    setStep(2);
  };

  const handleReset = () => {
    setStep(0);
    setPatientMode('existing');
    setSelectedPatientId(patients[0]?.id ?? '');
    setCustomPatient({ name: '', phone: '', email: '', address: '' });
    setItems([]);
    setInventorySelection('');
    setInventoryQuantity(1);
    setTaxRate(0.18);
    setNotes('');
    setPaymentMode('Cash');
    setPaymentStatus('Paid');
    setPaymentReference('');
    setCompletedInvoice(null);
    setValidationError('');
  };

  const downloadInvoice = () => {
    if (!completedInvoice) return;
    const html = generateInvoiceHtml(completedInvoice);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${completedInvoice.id}.html`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const printInvoice = () => {
    if (!completedInvoice) return;
    const html = generateInvoiceHtml(completedInvoice);
    const printWindow = window.open('', 'PRINT', 'width=900,height=650');
    if (!printWindow) return;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const taxRatePercent = useMemo(() => Math.round(taxRate * 10000) / 100, [taxRate]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
        <div className="flex flex-wrap items-center gap-3">
          {['Billing details', 'Payment', 'Invoice'].map((label, index) => {
            const isActive = step === index;
            const isCompleted = step > index;
            return (
              <div
                key={label}
                className={`flex items-center gap-3 rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-primary text-white shadow shadow-primary/30'
                    : isCompleted
                    ? 'bg-emerald-100 text-emerald-600'
                    : 'bg-neutral-100 text-neutral-500'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-current text-xs">
                  {isCompleted ? '✓' : index + 1}
                </span>
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {step === 0 && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-neutral-900">Customer details</h2>
                <p className="text-sm text-neutral-500">Select an existing patient or add a walk-in customer.</p>
              </div>
              <div className="flex gap-2 rounded-full bg-neutral-100 p-1 text-xs font-semibold text-neutral-600">
                {[
                  { label: 'Existing patient', value: 'existing' },
                  { label: 'Walk-in customer', value: 'custom' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setPatientMode(option.value);
                      setValidationError('');
                    }}
                    className={`rounded-full px-4 py-2 transition ${
                      patientMode === option.value ? 'bg-white text-primary shadow-sm shadow-primary/20' : ''
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {patientMode === 'existing' ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Patient list</label>
                  <select
                    value={selectedPatientId}
                    onChange={(event) => setSelectedPatientId(event.target.value)}
                    className="h-12 rounded-xl border border-neutral-200 px-4 text-sm text-neutral-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Select patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name} • {patient.phone}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedPatient && (
                  <div className="grid gap-2 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                    <p className="font-semibold text-neutral-900">{selectedPatient.name}</p>
                    {selectedPatient.phone && <p>Phone: {selectedPatient.phone}</p>}
                    {selectedPatient.prescription && <p>Prescription: {selectedPatient.prescription}</p>}
                    {selectedPatient.due > 0 && (
                      <p className="text-amber-600">Outstanding due: {formatCurrency(selectedPatient.due)}</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Customer name</label>
                  <input
                    value={customPatient.name}
                    onChange={(event) => setCustomPatient((previous) => ({ ...previous, name: event.target.value }))}
                    className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Walk-in customer"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Phone</label>
                  <input
                    value={customPatient.phone}
                    onChange={(event) => setCustomPatient((previous) => ({ ...previous, phone: event.target.value }))}
                    className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="+91 98XXX XXXXX"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Email</label>
                  <input
                    value={customPatient.email}
                    onChange={(event) => setCustomPatient((previous) => ({ ...previous, email: event.target.value }))}
                    className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="customer@email.com"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Address</label>
                  <textarea
                    value={customPatient.address}
                    onChange={(event) => setCustomPatient((previous) => ({ ...previous, address: event.target.value }))}
                    rows={3}
                    className="rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Optional"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-neutral-900">Sale items</h2>
                <p className="text-sm text-neutral-500">Pick products from inventory and adjust quantities.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={inventorySelection}
                  onChange={(event) => setInventorySelection(event.target.value)}
                  className="h-12 rounded-xl border border-neutral-200 px-4 text-sm text-neutral-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select inventory item</option>
                  {inventory.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} • {formatCurrency(product.price)}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={inventoryQuantity}
                  onChange={(event) => setInventoryQuantity(event.target.value)}
                  className="h-12 w-28 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  onClick={handleAddItem}
                  className="h-12 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-dark"
                >
                  Add item
                </button>
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full divide-y divide-neutral-100">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Item</th>
                    <th className="px-4 py-3 text-left">Quantity</th>
                    <th className="px-4 py-3 text-left">Unit price</th>
                    <th className="px-4 py-3 text-left">Total</th>
                    <th className="px-4 py-3 text-left"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm text-neutral-600">
                  {items.length ? (
                    items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-neutral-900">{item.name}</div>
                          {item.inventoryId && <div className="text-xs text-neutral-400">Inventory ID: {item.inventoryId}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(event) => handleQuantityChange(item.id, event.target.value)}
                            className="h-10 w-24 rounded-xl border border-neutral-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                          />
                        </td>
                        <td className="px-4 py-3">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-4 py-3 font-semibold text-neutral-900">{formatCurrency(item.total)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-semibold text-neutral-500 transition hover:bg-neutral-100"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-4 py-6 text-center text-sm text-neutral-400" colSpan={5}>
                        No items added yet. Choose an inventory item and click "Add item".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
              <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Notes</label>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={4}
                className="mt-2 rounded-2xl border border-neutral-200 px-4 py-3 text-sm text-neutral-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Add prescription details, delivery commitments, or special instructions"
              />
            </div>
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 text-sm text-neutral-600 shadow-sm shadow-primary/5">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-neutral-900">{formatCurrency(subtotal)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-neutral-900">Tax (%)</p>
                  <p className="text-xs text-neutral-400">Adjust GST slab for this bill</p>
                </div>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={taxRatePercent}
                  onChange={(event) => {
                    const nextValue = Math.max(0, Math.min(100, Number(event.target.value) || 0));
                    setTaxRate(nextValue / 100);
                  }}
                  className="h-12 w-24 rounded-xl border border-neutral-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span>Tax amount</span>
                <span className="font-semibold text-neutral-900">{formatCurrency(taxAmount)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4 text-base font-semibold text-neutral-900">
                <span>Grand total</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <button
                onClick={handleProceedToPayment}
                className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Proceed to payment
              </button>
              {validationError && (
                <p className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-500">{validationError}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
              <h2 className="text-xl font-semibold text-neutral-900">Review bill</h2>
              <p className="text-sm text-neutral-500">Confirm items and billing details before collecting payment.</p>

              <div className="mt-6 space-y-3 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                <p className="font-semibold text-neutral-900">{selectedPatient?.name}</p>
                {selectedPatient?.phone && <p>Phone: {selectedPatient.phone}</p>}
                {selectedPatient?.email && <p>Email: {selectedPatient.email}</p>}
                {selectedPatient?.address && <p>{selectedPatient.address}</p>}
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200">
                <table className="min-w-full divide-y divide-neutral-100 text-sm text-neutral-600">
                  <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                    <tr>
                      <th className="px-4 py-3 text-left">Item</th>
                      <th className="px-4 py-3 text-left">Qty</th>
                      <th className="px-4 py-3 text-left">Price</th>
                      <th className="px-4 py-3 text-left">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-semibold text-neutral-900">{item.name}</td>
                        <td className="px-4 py-3">{item.quantity}</td>
                        <td className="px-4 py-3">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-4 py-3 font-semibold text-neutral-900">{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
              <h3 className="text-lg font-semibold text-neutral-900">Payment mode</h3>
              <p className="text-sm text-neutral-500">Choose how the customer is paying for this purchase.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {paymentModes.map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setPaymentMode(mode)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      paymentMode === mode ? 'bg-primary text-white shadow-sm shadow-primary/20' : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Payment status</label>
                  <div className="flex gap-2 rounded-full bg-neutral-100 p-1 text-xs font-semibold text-neutral-600">
                    {paymentStatuses.map((status) => (
                      <button
                        key={status}
                        onClick={() => setPaymentStatus(status)}
                        className={`rounded-full px-4 py-2 transition ${
                          paymentStatus === status ? 'bg-white text-primary shadow-sm shadow-primary/20' : ''
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Reference / UTR</label>
                  <input
                    value={paymentReference}
                    onChange={(event) => setPaymentReference(event.target.value)}
                    className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Optional"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 text-sm text-neutral-600 shadow-sm shadow-primary/5">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-neutral-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span>Tax ({taxRatePercent}%)</span>
              <span className="font-semibold text-neutral-900">{formatCurrency(taxAmount)}</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4 text-base font-semibold text-neutral-900">
              <span>Amount due</span>
              <span>{formatCurrency(total)}</span>
            </div>
            {paymentStatus === 'Pending' && (
              <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-600">
                Invoice will be marked as pending with due amount {formatCurrency(total)}.
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={handleConfirmPayment}
                className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Complete invoice
              </button>
              <button
                onClick={() => setStep(0)}
                className="w-full rounded-full border border-neutral-200 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100"
              >
                Back to billing
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && completedInvoice && (
        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-emerald-500">Invoice generated</p>
                <h2 className="mt-1 text-2xl font-semibold text-neutral-900">{completedInvoice.patient}</h2>
                <p className="text-sm text-neutral-500">
                  {new Date(completedInvoice.timestamp).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
                completedInvoice.status === 'Paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
              }`}>
                {completedInvoice.status}
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                <p className="font-semibold text-neutral-900">Invoice ID</p>
                <p>{completedInvoice.id}</p>
              </div>
              <div className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                <p className="font-semibold text-neutral-900">Payment mode</p>
                <p>
                  {completedInvoice.paymentMode}
                  {completedInvoice.paymentReference ? ` • ${completedInvoice.paymentReference}` : ''}
                </p>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200">
              <table className="min-w-full divide-y divide-neutral-100 text-sm text-neutral-600">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Item</th>
                    <th className="px-4 py-3 text-left">Qty</th>
                    <th className="px-4 py-3 text-left">Price</th>
                    <th className="px-4 py-3 text-left">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {completedInvoice.items.map((item, index) => (
                    <tr key={`${item.name}-${index}`}>
                      <td className="px-4 py-3 font-semibold text-neutral-900">{item.name}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-4 py-3 font-semibold text-neutral-900">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {completedInvoice.notes && (
              <div className="mt-6 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                <p className="font-semibold text-neutral-900">Notes</p>
                <p className="mt-2 whitespace-pre-line">{completedInvoice.notes}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 text-sm text-neutral-600 shadow-sm shadow-primary/5">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-neutral-900">{formatCurrency(completedInvoice.subtotal)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span>Tax ({Math.round(completedInvoice.taxRate * 100)}%)</span>
                <span className="font-semibold text-neutral-900">{formatCurrency(completedInvoice.taxAmount)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4 text-base font-semibold text-neutral-900">
                <span>Total</span>
                <span>{formatCurrency(completedInvoice.total)}</span>
              </div>
              {completedInvoice.dueAmount > 0 && (
                <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-600">
                  Pending dues: {formatCurrency(completedInvoice.dueAmount)}
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
              <div className="flex flex-col gap-3">
                <button
                  onClick={downloadInvoice}
                  className="w-full rounded-full border border-neutral-200 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100"
                >
                  Download invoice
                </button>
                <button
                  onClick={printInvoice}
                  className="w-full rounded-full border border-neutral-200 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100"
                >
                  Print receipt
                </button>
                <button
                  onClick={handleReset}
                  className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
                >
                  Create new bill
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingPage;
