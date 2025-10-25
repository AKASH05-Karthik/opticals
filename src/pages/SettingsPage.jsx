const SettingsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-neutral-900">Settings</h2>
        <p className="text-sm text-neutral-500">Configure store preferences, billing defaults, and integrations.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <h3 className="text-lg font-semibold text-neutral-900">Store Profile</h3>
          <div className="mt-4 space-y-4 text-sm text-neutral-600">
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">Store name</p>
              <p className="font-semibold text-neutral-900">Optical Suite - MG Road</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">GST number</p>
              <p className="font-semibold text-neutral-900">29ABCDE1234F1Z5</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">POS devices</p>
              <p className="font-semibold text-neutral-900">3 active devices</p>
            </div>
          </div>
          <button className="mt-6 rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100">
            Edit profile
          </button>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <h3 className="text-lg font-semibold text-neutral-900">Billing Preferences</h3>
          <div className="mt-4 space-y-3 text-sm text-neutral-600">
            <div className="flex items-center justify-between">
              <span>Default tax slab</span>
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold">18%</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Invoice prefix</span>
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold">INV-</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Payment reminders</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-600">Enabled</span>
            </div>
          </div>
          <button className="mt-6 rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100">
            Update billing rules
          </button>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <h3 className="text-lg font-semibold text-neutral-900">Integrations</h3>
          <div className="mt-4 space-y-3 text-sm text-neutral-600">
            <div className="flex items-center justify-between">
              <span>UPI payments</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-600">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span>SMS notifications</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-600">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Accounting export</span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-600">Action required</span>
            </div>
          </div>
          <button className="mt-6 rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100">
            Manage integrations
          </button>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <h3 className="text-lg font-semibold text-neutral-900">Security & Team</h3>
          <div className="mt-4 space-y-3 text-sm text-neutral-600">
            <div className="flex items-center justify-between">
              <span>Two-factor authentication</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-600">Enabled</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Active team members</span>
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold">12</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Access logs</span>
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold">View</span>
            </div>
          </div>
          <button className="mt-6 rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100">
            Manage team
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
