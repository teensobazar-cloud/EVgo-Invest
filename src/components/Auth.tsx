import { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import { Wallet, LogIn, ShieldCheck, TrendingUp, DollarSign, Zap } from 'lucide-react';
import { motion } from 'motion/react';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message || 'Failed to login with Google');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-xl"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-600/20">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            EVgo
          </h1>
          <p className="text-slate-500 mt-2 text-center text-sm font-medium">
            The most trusted investment platform in Pakistan.
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <FeatureItem 
            icon={<ShieldCheck className="w-5 h-5 text-emerald-600" />} 
            label="Secure EasyPaisa Deposits" 
          />
          <FeatureItem 
            icon={<TrendingUp className="w-5 h-5 text-emerald-600" />} 
            label="Daily ROI up to 10%" 
          />
          <FeatureItem 
            icon={<DollarSign className="w-5 h-5 text-emerald-600" />} 
            label="Instant Withdrawals" 
          />
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-bold text-center">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-emerald-600 text-white hover:bg-emerald-700 transition-all font-black py-4 px-4 rounded-2xl shadow-lg shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
            />
          ) : (
            <>
              <LogIn className="w-5 h-5" />
              Continue with Google
            </>
          )}
        </button>

        <p className="mt-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          Secure & Encrypted
        </p>
      </motion.div>
    </div>
  );
}

function FeatureItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
      {icon}
      <span className="text-sm text-slate-700 font-bold">{label}</span>
    </div>
  );
}
