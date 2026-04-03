import { useState, useEffect } from 'react';
import { collection, addDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, DepositRequest } from '../types';
import { EASYPAISA_ACCOUNT } from '../constants';
import { motion } from 'motion/react';
import { ArrowDownCircle, Copy, CheckCircle2, Clock, AlertCircle, XCircle, ChevronRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '../lib/utils';

interface DepositProps {
  profile: UserProfile | null;
  onBack?: () => void;
}

export default function Deposit({ profile, onBack }: DepositProps) {
  const [amount, setAmount] = useState<number>(0);
  const [transactionId, setTransactionId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!profile) return;

    const q = query(
      collection(db, 'deposits'),
      where('userId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DepositRequest));
      setDeposits(docs);
    });

    return () => unsubscribe();
  }, [profile]);

  const handleCopy = () => {
    navigator.clipboard.writeText(EASYPAISA_ACCOUNT.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (amount < 500) {
      setStatus('error');
      setMessage('Minimum deposit amount is Rs. 500');
      return;
    }

    if (!transactionId) {
      setStatus('error');
      setMessage('Please enter your EasyPaisa Transaction ID');
      return;
    }

    setLoading(true);
    setStatus('idle');
    setMessage('');
    try {
      const deposit: DepositRequest = {
        userId: profile.uid,
        userEmail: profile.email,
        amount: amount,
        transactionId: transactionId,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, 'deposits'), deposit);
      setStatus('success');
      setMessage('Deposit request submitted successfully! Our team will verify it within 2-4 hours.');
      setAmount(0);
      setTransactionId('');
      // if (onBack) onBack(); // Don't auto-back so user can see success message
    } catch (error) {
      console.error('Error submitting deposit:', error);
      setStatus('error');
      setMessage('Failed to submit deposit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        {onBack && (
          <button onClick={onBack} className="p-2 bg-white border border-slate-200 rounded-xl">
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
        )}
        <h1 className="text-xl font-bold text-slate-800">Recharge Funds</h1>
      </div>

      <div className="space-y-6">
        {/* Step 1: Account Details */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <span className="text-emerald-600 font-bold text-sm">01</span>
            </div>
            <h2 className="text-lg font-bold text-slate-800">Transfer Funds</h2>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
            <div>
              <p className="text-slate-400 text-[10px] uppercase tracking-wider mb-1 font-bold">EasyPaisa Account Number</p>
              <div className="flex items-center justify-between">
                <p className="text-xl font-mono font-black text-emerald-600">{EASYPAISA_ACCOUNT.number}</p>
                <button
                  onClick={handleCopy}
                  className="p-2 bg-white border border-slate-200 rounded-lg transition-colors"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
                </button>
              </div>
            </div>
            <div>
              <p className="text-slate-400 text-[10px] uppercase tracking-wider mb-1 font-bold">Account Name</p>
              <p className="text-md font-bold text-slate-800">{EASYPAISA_ACCOUNT.name}</p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-800 leading-relaxed">
              Please ensure you send the exact amount and save the Transaction ID (TID) from the EasyPaisa SMS or App.
            </p>
          </div>
        </motion.div>

        {/* Step 2: Submit Form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <span className="text-emerald-600 font-bold text-sm">02</span>
            </div>
            <h2 className="text-lg font-bold text-slate-800">Submit Details</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {status !== 'idle' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={cn(
                  "p-4 rounded-2xl flex items-center gap-3 text-xs font-bold",
                  status === 'success' ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                )}
              >
                {status === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                {message}
              </motion.div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recharge Amount (PKR)</label>
              <input
                type="number"
                required
                min="500"
                value={amount || ''}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="Min. 500"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">EasyPaisa Transaction ID (TID)</label>
              <input
                type="text"
                required
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter 11-digit TID"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
              ) : (
                <>
                  <ArrowDownCircle className="w-5 h-5" />
                  Submit Recharge
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
