import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { apiError } from '@/api/client';
import { authApi } from '@/api/endpoints';
import { Spinner } from '@/components/ui';

/** Landing page for the link in the password-reset email. */
export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') ?? '';
  const [newPassword, setNew] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirm) return toast.error('নতুন পাসওয়ার্ড দুটি মিলছে না');
    setLoading(true);
    try {
      await authApi.resetPassword({ token, newPassword });
      toast.success('পাসওয়ার্ড পরিবর্তন হয়েছে, এখন লগ ইন করুন');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="mb-6 text-center text-2xl font-bold text-brand">নতুন পাসওয়ার্ড দিন</h1>
        {token ? (
          <form onSubmit={submit}>
            <div className="mb-4">
              <label className="label" htmlFor="new-password">নতুন পাসওয়ার্ড</label>
              <input id="new-password" type="password" className="input" required minLength={12}
                autoComplete="new-password" value={newPassword} onChange={(e) => setNew(e.target.value)} />
              <p className="hint">কমপক্ষে ১২ অক্ষর</p>
            </div>
            <div className="mb-5">
              <label className="label" htmlFor="confirm-password">নতুন পাসওয়ার্ড (পুনরায়)</label>
              <input id="confirm-password" type="password" className="input" required
                autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            <button className="btn-primary w-full" type="submit" disabled={loading}>
              {loading && <Spinner className="h-4 w-4 text-white" />} সংরক্ষণ করুন
            </button>
          </form>
        ) : (
          <p className="text-center text-sm text-slate-600">লিংকটি সঠিক নয়। নতুন রিসেট লিংক চেয়ে নিন।</p>
        )}
        <Link to="/login" className="mt-4 block text-center text-sm text-slate-500 hover:text-brand">
          ← লগ ইনে ফিরে যান
        </Link>
      </div>
    </div>
  );
}
