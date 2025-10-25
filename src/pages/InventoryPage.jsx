import { Fragment, useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext.jsx';

const InventoryPage = () => {
  const {
    data,
    setInventorySearch,
    inventorySearch,
    inventoryCategory,
    setInventoryCategory,
    inventoryCategories,
  } = useAppData();
  const { inventory } = data;
  const [sortKey, setSortKey] = useState('stock');
  const [sortDirection, setSortDirection] = useState('asc');

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }),
    []
  );

  const stockSummary = useMemo(() => {
    const totalStock = inventory.reduce((accumulator, item) => accumulator + item.stock, 0);
    const lowStock = inventory.filter((item) => item.stock <= item.reorderLevel).length;
    const totalValue = inventory.reduce((accumulator, item) => accumulator + item.price * item.stock, 0);
    return { totalStock, lowStock, totalValue };
  }, [inventory]);

  const sortedInventory = useMemo(() => {
    return [...inventory].sort((a, b) => {
      const direction = sortDirection === 'asc' ? 1 : -1;
      if (sortKey === 'stock') {
        return (a.stock - b.stock) * direction;
      }
      if (sortKey === 'price') {
        return (a.price - b.price) * direction;
      }
      return a.name.localeCompare(b.name) * direction;
    });
  }, [inventory, sortKey, sortDirection]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-neutral-900">Inventory</h2>
          <p className="text-sm text-neutral-500">Track frames, lenses, and accessories to avoid stockouts.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => window.alert('Adjusting stock quantities...')}
            className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100"
          >
            Stock adjustment
          </button>
          <button
            onClick={() => window.alert('Launching add inventory modal...')}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Add item
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-neutral-200 bg-white shadow-sm shadow-primary/5">
          <div className="flex flex-col gap-4 border-b border-neutral-200 p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-2 rounded-2xl border border-neutral-200 px-4 py-3">
              <input
                type="search"
                placeholder="Search inventory"
                value={inventorySearch}
                onChange={(event) => setInventorySearch(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {inventoryCategories.map((category) => {
                const isActive = inventoryCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setInventoryCategory(category)}
                    className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                      isActive ? 'bg-primary text-white shadow-sm shadow-primary/30' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-neutral-400">
            <button onClick={() => handleSort('name')} className="text-left text-neutral-500 transition hover:text-neutral-700">
              Product {sortKey === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
            </button>
            <div className="hidden flex-1 items-center justify-end gap-8 md:flex">
              <button onClick={() => handleSort('stock')} className="text-neutral-500 transition hover:text-neutral-700">
                Stock {sortKey === 'stock' && (sortDirection === 'asc' ? '↑' : '↓')}
              </button>
              <button onClick={() => handleSort('price')} className="text-neutral-500 transition hover:text-neutral-700">
                Price {sortKey === 'price' && (sortDirection === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>
          <div className="divide-y divide-neutral-100">
            {sortedInventory.map((item) => (
              <div key={item.id} className="grid gap-4 p-6 text-sm text-neutral-600 md:grid-cols-[2fr,1fr,1fr,1fr,auto] md:items-center">
                <div>
                  <p className="font-semibold text-neutral-900">{item.name}</p>
                  <p className="text-xs text-neutral-500">SKU: {item.sku}</p>
                  <p className="text-xs text-neutral-500">Brand: {item.brand}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-neutral-400">Category</p>
                  <p className="font-medium text-neutral-900">{item.category}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-neutral-400">In stock</p>
                  <p className={`font-semibold ${item.stock <= item.reorderLevel ? 'text-amber-500' : 'text-emerald-500'}`}>{item.stock}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-neutral-400">Reorder level</p>
                  <p className="font-medium text-neutral-900">{item.reorderLevel}</p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <p className="font-semibold text-neutral-900">{currencyFormatter.format(item.price)}</p>
                  <button
                    className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100"
                    onClick={() => window.alert(`Reorder request raised for ${item.name}`)}
                  >
                    Reorder
                  </button>
                </div>
              </div>
            ))}
            {!sortedInventory.length && (
              <div className="p-8 text-center text-sm text-neutral-500">No inventory items match the current search or filters.</div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <h3 className="text-lg font-semibold text-neutral-900">Stock Health</h3>
            <div className="mt-4 space-y-3 text-sm text-neutral-600">
              <div className="rounded-2xl bg-neutral-50 p-4">
                <p className="text-xs uppercase tracking-wide text-neutral-400">Total units</p>
                <p className="text-lg font-semibold text-neutral-900">{stockSummary.totalStock}</p>
                <p className="text-xs text-neutral-500">Across all categories.</p>
              </div>
              <div className="rounded-2xl bg-neutral-50 p-4">
                <p className="text-xs uppercase tracking-wide text-neutral-400">Low stock SKUs</p>
                <p className="text-lg font-semibold text-neutral-900">{stockSummary.lowStock}</p>
                <p className="text-xs text-neutral-500">Below reorder threshold.</p>
              </div>
              <div className="rounded-2xl bg-neutral-50 p-4">
                <p className="text-xs uppercase tracking-wide text-neutral-400">Inventory value</p>
                <p className="text-lg font-semibold text-neutral-900">{currencyFormatter.format(stockSummary.totalValue)}</p>
                <p className="text-xs text-neutral-500">Calculated using current prices.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm shadow-primary/5">
            <h3 className="text-lg font-semibold text-neutral-900">Recent Supplier Activity</h3>
            <div className="mt-4 space-y-3 text-sm text-neutral-600">
              {data.activityLog
                .filter((entry) => entry.description.toLowerCase().includes('order'))
                .slice(0, 3)
                .map((entry) => (
                  <div key={entry.id} className="rounded-2xl bg-neutral-50 p-4">
                    <p className="font-semibold text-neutral-900">{entry.description}</p>
                    <p className="text-xs text-neutral-500">
                      {new Date(entry.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                ))}
              {!data.activityLog.length && <p className="rounded-2xl bg-neutral-50 p-4 text-xs text-neutral-500">Supplier activity will appear here.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
