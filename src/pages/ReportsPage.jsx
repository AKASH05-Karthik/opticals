const metrics = [
  { name: 'Monthly Revenue', value: '₹12.8L', change: '+22%', trend: 'up' },
  { name: 'Average Invoice Value', value: '₹2,560', change: '+9%', trend: 'up' },
  { name: 'Patient Conversion', value: '64%', change: '-3%', trend: 'down' },
  { name: 'Lens Attachment Rate', value: '78%', change: '+5%', trend: 'up' },
];

const ReportsPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-neutral-900">Reports & Analytics</h2>
          <p className="text-sm text-neutral-500">Get deeper insights into store performance, product mix, and revenue trends.</p>
        </div>
        <div className="flex gap-3">
          <button className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100">
            Download PDF
          </button>
          <button className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark">
            Schedule report
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.name} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-primary/5">
            <p className="text-xs uppercase tracking-wide text-neutral-400">{metric.name}</p>
            <p className="mt-3 text-2xl font-semibold text-neutral-900">{metric.value}</p>
            <p
              className={`text-xs font-semibold ${
                metric.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {metric.change} vs last month
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-neutral-900">Revenue Breakdown</h3>
            <button className="text-sm font-medium text-primary hover:text-primary-dark">Customize</button>
          </div>
          <div className="mt-4 h-64 rounded-2xl bg-neutral-50 shadow-inner"></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3 text-sm text-neutral-600">
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">Frames</p>
              <p className="text-lg font-semibold text-neutral-900">49%</p>
              <p className="text-xs text-neutral-500">Ray-Ban, Titan, Vogue dominate sales.</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">Lenses</p>
              <p className="text-lg font-semibold text-neutral-900">34%</p>
              <p className="text-xs text-neutral-500">Progressive lenses driving growth.</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">Accessories</p>
              <p className="text-lg font-semibold text-neutral-900">17%</p>
              <p className="text-xs text-neutral-500">Lens cleaners and cases.</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
          <h3 className="text-lg font-semibold text-neutral-900">Top Performing Stores</h3>
          <div className="mt-4 space-y-3 text-sm text-neutral-600">
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-900">Optical Suite - MG Road</p>
              <p className="text-xs text-neutral-500">₹4.1L revenue • +18% MoM</p>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-900">Optical Suite - Koramangala</p>
              <p className="text-xs text-neutral-500">₹3.6L revenue • +12% MoM</p>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-900">Optical Suite - Pune</p>
              <p className="text-xs text-neutral-500">₹3.2L revenue • +9% MoM</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-neutral-900">Lens Sales Performance</h3>
          <div className="flex gap-2 text-xs">
            <button className="rounded-full border border-neutral-200 px-3 py-1 font-semibold text-neutral-600 hover:bg-neutral-100">
              Last 30 days
            </button>
            <button className="rounded-full border border-neutral-200 px-3 py-1 font-semibold text-neutral-600 hover:bg-neutral-100">
              Quarterly
            </button>
            <button className="rounded-full bg-primary px-3 py-1 font-semibold text-white hover:bg-primary-dark">
              Custom
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-neutral-50 p-4">
            <p className="text-sm font-semibold text-neutral-700">Progressive</p>
            <p className="mt-1 text-xs text-neutral-500">Growth of 28% this quarter.</p>
            <div className="mt-3 h-24 rounded-xl bg-white/70 shadow-inner"></div>
          </div>
          <div className="rounded-2xl bg-neutral-50 p-4">
            <p className="text-sm font-semibold text-neutral-700">Blue Light Blocking</p>
            <p className="mt-1 text-xs text-neutral-500">Steady demand, 12% YoY increase.</p>
            <div className="mt-3 h-24 rounded-xl bg-white/70 shadow-inner"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
