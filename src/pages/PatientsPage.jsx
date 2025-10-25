import { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext.jsx';

const statusFilters = ['All', 'Follow-up', 'High-value', 'New', 'Repeat'];

const PatientRow = ({ patient, onCreateInvoice }) => {
  const dueAmountFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });

  return (
    <div className="grid gap-4 p-6 text-sm text-neutral-600 md:grid-cols-[2fr,1.5fr,1.5fr,1fr,auto] md:items-center">
      <div>
        <p className="font-semibold text-neutral-900">{patient.name}</p>
        <p className="text-xs text-neutral-500">{patient.phone}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {patient.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-neutral-400">Last visit</p>
        <p className="font-medium text-neutral-900">{new Date(patient.lastVisit).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-neutral-400">Prescription</p>
        <p className="font-medium text-neutral-900">{patient.prescription}</p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-neutral-400">Due</p>
        <p className={`font-semibold ${patient.due ? 'text-amber-500' : 'text-emerald-500'}`}>
          {patient.due ? dueAmountFormatter.format(patient.due) : 'No dues'}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-2 text-xs font-semibold">
        <button className="rounded-lg border border-neutral-200 px-3 py-2 text-neutral-600 transition hover:bg-neutral-100">
          View
        </button>
        <button
          className="rounded-lg border border-primary/30 px-3 py-2 text-primary transition hover:bg-primary/10"
          onClick={() => onCreateInvoice(patient)}
        >
          Invoice
        </button>
      </div>
    </div>
  );
};

const AddPatientModal = ({ open, onClose, onSubmit }) => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    prescription: '',
    due: 0,
    tags: ['New'],
  });
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name || !form.phone || !form.prescription) {
      setError('Name, phone, and prescription are required');
      return;
    }
    onSubmit({
      ...form,
      id: `PAT-${Math.floor(Math.random() * 900 + 100)}`,
      lastVisit: new Date().toISOString().slice(0, 10),
      due: Number(form.due) || 0,
    });
    setForm({ name: '', phone: '', prescription: '', due: 0, tags: ['New'] });
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 px-4 py-8">
      <div className="w-full max-w-xl rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl shadow-primary/10">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral-900">Add patient</h3>
          <button onClick={onClose} className="rounded-full px-2 py-1 text-neutral-400 transition hover:bg-neutral-100">
            ✕
          </button>
        </div>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Full name</label>
            <input
              value={form.name}
              onChange={(event) => setForm((previous) => ({ ...previous, name: event.target.value }))}
              className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Patient name"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Phone number</label>
            <input
              value={form.phone}
              onChange={(event) => setForm((previous) => ({ ...previous, phone: event.target.value }))}
              className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="+91 98765 43210"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Prescription</label>
            <input
              value={form.prescription}
              onChange={(event) => setForm((previous) => ({ ...previous, prescription: event.target.value }))}
              className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="SPH -1.25 / -1.50"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Outstanding due (₹)</label>
            <input
              type="number"
              min="0"
              value={form.due}
              onChange={(event) => setForm((previous) => ({ ...previous, due: event.target.value }))}
              className="h-12 rounded-xl border border-neutral-200 px-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="0"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Tags</label>
            <div className="flex flex-wrap gap-2">
              {statusFilters
                .filter((filter) => filter !== 'All')
                .map((tag) => {
                  const isActive = form.tags.includes(tag);
                  return (
                    <button
                      type="button"
                      key={tag}
                      onClick={() =>
                        setForm((previous) => ({
                          ...previous,
                          tags: isActive
                            ? previous.tags.filter((item) => item !== tag)
                            : [...previous.tags, tag],
                        }))
                      }
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isActive ? 'bg-primary text-white' : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
            </div>
          </div>
          {error && <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-500">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Save patient
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const PatientsPage = () => {
  const { data, addPatient, registerSale, setPatientSearch, patientSearch } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const { patients } = data;

  const filteredPatients = useMemo(() => {
    if (statusFilter === 'All') return patients;
    return patients.filter((patient) => patient.tags.includes(statusFilter));
  }, [patients, statusFilter]);

  const handleAddPatient = (patient) => {
    addPatient(patient);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <AddPatientModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleAddPatient} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-neutral-900">Patients</h2>
          <p className="text-sm text-neutral-500">Manage patient records, prescriptions, and follow-ups.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100"
            onClick={() => window.alert('Exporting CSV of patients...')}
          >
            Export CSV
          </button>
          <button
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            onClick={() => setModalOpen(true)}
          >
            Add patient
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-neutral-200 bg-white shadow-sm shadow-primary/5">
        <div className="flex flex-col gap-4 border-b border-neutral-200 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-2xl border border-neutral-200 px-4 py-3">
            <input
              type="search"
              placeholder="Search by name, phone, or prescription"
              value={patientSearch}
              onChange={(event) => setPatientSearch(event.target.value)}
              className="w-full bg-transparent text-sm text-neutral-600 outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((filter) => {
              const isActive = statusFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                    isActive ? 'bg-primary text-white shadow-sm shadow-primary/30' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>
        <div className="divide-y divide-neutral-100">
          {filteredPatients.map((patient) => (
            <PatientRow key={patient.id} patient={patient} onCreateInvoice={() => registerSale({ patient: patient.name, total: patient.due || 2500 })} />
          ))}
          {!filteredPatients.length && (
            <div className="p-8 text-center text-sm text-neutral-500">
              No patients match this search. Try adjusting filters or add a new patient.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientsPage;
