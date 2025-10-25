import { useState } from 'react';
import { useAppData } from '../context/AppDataContext.jsx';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [formError, setFormError] = useState('');
  const { login, authError, authLoading, authHints } = useAppData();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email || !password) {
      setFormError('Email and password are required');
      return;
    }
    setFormError('');
    await login({ email, password, remember });
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-100 md:flex-row">
      <div className="relative hidden flex-1 items-center justify-center bg-primary lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary-dark to-neutral-900 opacity-90" />
        <div className="relative z-10 flex max-w-md flex-col gap-6 p-12 text-white">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl font-bold">
            OS
          </div>
          <h1 className="text-3xl font-semibold leading-tight">Optical Suite Billing Platform</h1>
          <p className="text-sm text-white/80">
            Streamline eyewear sales, manage patient prescriptions, track inventory, and generate invoices instantly with an all-in-one optical store platform.
          </p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-2xl font-semibold">12K+</p>
              <p className="text-xs text-white/70">Invoices generated monthly</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-2xl font-semibold">98%</p>
              <p className="text-xs text-white/70">Customer satisfaction</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-2xl font-semibold">450+</p>
              <p className="text-xs text-white/70">Partner optical stores</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-2xl font-semibold">24/7</p>
              <p className="text-xs text-white/70">Cloud backups</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white/80 p-8 shadow-xl shadow-primary/5 backdrop-blur">
          <div className="mb-8 flex flex-col gap-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-lg font-semibold text-primary">
              OS
            </div>
            <h2 className="text-2xl font-semibold text-neutral-900">Sign in to Optical Suite</h2>
            <p className="text-sm text-neutral-500">Enter your credentials to access billing, inventory, and patient records.</p>
          </div>
          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-medium text-neutral-700">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-12 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="you@opticalsuite.com"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-medium text-neutral-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Enter your password"
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-neutral-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-neutral-300 text-primary focus:ring-primary"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Remember me
              </label>
              <button type="button" className="text-sm font-medium text-primary hover:text-primary-dark">
                Forgot password?
              </button>
            </div>
            {(formError || authError) && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {formError || authError}
              </div>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="h-12 rounded-xl bg-primary text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-primary/70"
            >
              {authLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <div className="mt-8 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Quick logins</p>
            <div className="mt-3 grid gap-3">
              <button
                type="button"
                onClick={() => {
                  setEmail(authHints?.admin?.email ?? '');
                  setPassword(authHints?.admin?.password ?? '');
                  setFormError('');
                }}
                className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 text-left text-sm transition hover:bg-white"
              >
                <span>
                  <span className="font-semibold text-neutral-900">Admin</span>
                  <span className="ml-2 text-xs uppercase tracking-wide text-neutral-400">{authHints?.admin?.role ?? 'admin'}</span>
                </span>
                <span className="text-xs text-neutral-500">{authHints?.admin?.email}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail(authHints?.cashier?.email ?? '');
                  setPassword(authHints?.cashier?.password ?? '');
                  setFormError('');
                }}
                className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 text-left text-sm transition hover:bg-white"
              >
                <span>
                  <span className="font-semibold text-neutral-900">Cashier</span>
                  <span className="ml-2 text-xs uppercase tracking-wide text-neutral-400">{authHints?.cashier?.role ?? 'cashier'}</span>
                </span>
                <span className="text-xs text-neutral-500">{authHints?.cashier?.email}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
