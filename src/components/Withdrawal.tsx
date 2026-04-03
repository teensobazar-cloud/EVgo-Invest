import { useState, useEffect } from 'react';
import { collection, addDoc, query, where, onSnapshot, orderBy, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, WithdrawalRequest } from '../types';
import { motion } from 'motion/react';
import { ArrowUpCircle, Clock, CheckCircle2, AlertCircle, XCircle, Wallet, ChevronRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '../lib/utils';

interface WithdrawalProps {
  profile: UserProfile | null;
  onBack?: () => void;
}

export default function Withdrawal({ profile, onBack }: WithdrawalProps) {
  const [amount, setAmount] = useState<number>(0);
  const [easyPaisaNumber, setEasyPaisaNumber] = useState<string>('');
  const [easyPaisaName, setEasyPaisaName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!profile) return;

    const q = query(
      collection(db, 'withdrawals'),
      where('userId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest));
      setWithdrawals(docs);
    });

    return () => unsubscribe();
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (amount < 3000) {
      setStatus('error');
      setMessage('Minimum withdrawal amount is Rs. 3000');
      return;
    }

    if (profile.balance < amount) {
      setStatus('error');
      setMessage('Insufficient balance for withdrawal.');
      return;
    }

    if (easyPaisaNumber.length < 11) {
      setStatus('error');
      setMessage('Please enter a valid 11-digit EasyPaisa number.');
      return;
    }

    setLoading(true);
    setStatus('idle');
    setMessage('');
    try {
      const withdrawal: WithdrawalRequest = {
        userId: profile.uid,
        userEmail: profile.email,
        amount: amount,
        easyPaisaNumber: easyPaisaNumber,
        easyPaisaName: easyPaisaName,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      // Deduct from balance immediately
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        balance: increment(-amount)
      });

      await addDoc(collection(db, 'withdrawals'), withdrawal);
      setStatus('success');
      setMessage('Withdrawal request submitted! Funds will be transferred within 24 hours.');
      setAmount(0);
      setEasyPaisaNumber('');
      setEasyPaisaName('');
      // if (onBack) onBack();
    } catch (error) {
      console.error('Error submitting withdrawal:', error);
      setStatus('error');
      setMessage('Failed to submit withdrawal request. Please try again.');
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
        <h1 className="text-xl font-bold text-slate-800">Withdraw Funds</h1>
      </div>

      <div className="space-y-6">
        {/* Balance Info */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden"
        >
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 blur-3xl rounded-full" />
          <div className="relative z-10">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
              <Wallet className="w-8 h-8 text-white" />
            </div>
            <p className="text-emerald-100 text-[10px] uppercase tracking-wider mb-1 font-bold">Available Balance</p>
            <h2 className="text-3xl font-black mb-6">Rs. {profile?.balance.toFixed(2)}</h2>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-emerald-50 text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>Minimum Withdrawal: Rs. 3000</span>
              </div>
              <div className="flex items-center gap-3 text-emerald-50 text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>Processing Time: 24 Hours</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Withdrawal Form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm"
        >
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
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Withdrawal Amount (PKR)</label>
              <input
                type="number"
                required
                min="3000"
                value={amount || ''}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="Min. 3000"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">EasyPaisa Account Number</label>
              <input
                type="text"
                required
                value={easyPaisaNumber}
                onChange={(e) => setEasyPaisaNumber(e.target.value)}
                placeholder="03XXXXXXXXX"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account Holder Name</label>
              <input
                type="text"
                required
                value={easyPaisaName}
                onChange={(e) => setEasyPaisaName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold"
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
                  <ArrowUpCircle className="w-5 h-5" />
                  Request Withdrawal
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
