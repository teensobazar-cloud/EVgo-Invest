import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, InvestmentRecord } from '../types';
import { motion } from 'motion/react';
import { Zap, Clock, History, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface MyPackagesProps {
  profile: UserProfile | null;
}

export default function MyPackages({ profile }: MyPackagesProps) {
  const [investments, setInvestments] = useState<InvestmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    const qInv = query(
      collection(db, 'investments'),
      where('userId', '==', profile.uid),
      orderBy('startDate', 'desc')
    );
    const unsubscribe = onSnapshot(qInv, (snapshot) => {
      setInvestments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as InvestmentRecord)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
          <History className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">My Packages</h2>
          <p className="text-slate-500 text-sm">Your active rental plans.</p>
        </div>
      </div>

      {investments.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center">
          <Zap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-bold">No Active Packages</p>
          <p className="text-slate-400 text-xs mt-1">Rent a plan to start earning daily profit.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {investments.map((inv, index) => (
            <motion.div
              key={inv.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
                    <Zap className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{inv.planName}</h3>
                    <p className="text-[10px] text-slate-500">Rs. {inv.dailyProfit.toFixed(2)} Daily Profit</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Auto-Profit
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-1 rounded-lg uppercase",
                    inv.status === 'active' ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"
                  )}>
                    {inv.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-50">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Rented Amount</p>
                  <p className="text-sm font-black text-slate-800">Rs. {inv.amount}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Total Duration</p>
                  <p className="text-sm font-black text-slate-800">{inv.durationDays} Days</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Start Date</p>
                  <p className="text-[10px] font-bold text-slate-600">{new Date(inv.startDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">End Date</p>
                  <p className="text-[10px] font-bold text-slate-600">{new Date(inv.endDate).toLocaleDateString()}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
