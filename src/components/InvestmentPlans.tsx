import { useState } from 'react';
import { doc, updateDoc, increment, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, InvestmentRecord } from '../types';
import { INVESTMENT_PLANS } from '../constants';
import { motion } from 'motion/react';
import { Zap, CheckCircle2, AlertCircle, ArrowRightCircle, Clock } from 'lucide-react';
import { addDays } from 'date-fns';
import { cn } from '../lib/utils';

interface InvestmentPlansProps {
  profile: UserProfile | null;
}

export default function InvestmentPlans({ profile }: InvestmentPlansProps) {
  const [investing, setInvesting] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'common' | 'coming'>('common');

  const handleInvest = async (planId: string) => {
    if (!profile) return;

    const plan = INVESTMENT_PLANS.find(p => p.id === planId);
    if (!plan) return;

    if (profile.balance < plan.minAmount) {
      alert('Insufficient balance. Please recharge funds first.');
      return;
    }

    setInvesting(planId);
    try {
      const dailyProfit = (plan.minAmount * plan.dailyProfitPercent) / 100;
      const startDate = new Date();
      const endDate = addDays(startDate, plan.durationDays);

      const investment: InvestmentRecord = {
        userId: profile.uid,
        planId: plan.id,
        planName: plan.name,
        amount: plan.minAmount,
        dailyProfit: dailyProfit,
        durationDays: plan.durationDays,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        status: 'active',
        lastProfitClaim: addDays(startDate, -1).toISOString(),
      };

      await addDoc(collection(db, 'investments'), investment);

      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        balance: increment(-plan.minAmount),
        totalInvested: increment(plan.minAmount)
      });

      alert(`Successfully rented ${plan.name}!`);
    } catch (error) {
      console.error('Error investing:', error);
      alert('Failed to process investment. Please try again.');
    } finally {
      setInvesting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex bg-white rounded-2xl p-1 shadow-sm border border-slate-200">
        <button 
          onClick={() => setActiveSubTab('common')}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
            activeSubTab === 'common' ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20" : "text-slate-400"
          )}
        >
          Common
        </button>
        <button 
          onClick={() => setActiveSubTab('coming')}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
            activeSubTab === 'coming' ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20" : "text-slate-400"
          )}
        >
          Coming Soon
        </button>
      </div>

      {activeSubTab === 'common' ? (
        <div className="space-y-6">
          {INVESTMENT_PLANS.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm"
            >
              <div className="p-6 space-y-4">
                <div className="flex gap-4">
                  <div className="w-24 h-24 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0">
                    <img 
                      src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=200" 
                      alt={plan.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-black text-slate-800">{plan.name}</h3>
                    <div className="flex gap-2 mt-1">
                      <span className="bg-emerald-100 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-full">Share Rental</span>
                      <span className="bg-emerald-100 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-full">Share Income</span>
                    </div>
                    <p className="text-emerald-600 font-black text-lg mt-2">The Price: Rs. {plan.minAmount}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-4 border-y border-slate-100">
                  <div className="text-center">
                    <p className="text-emerald-600 font-bold text-sm">{plan.durationDays} Day</p>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Cycle</p>
                  </div>
                  <div className="text-center border-x border-slate-100">
                    <p className="text-emerald-600 font-bold text-sm">Rs. {(plan.minAmount * plan.dailyProfitPercent / 100).toFixed(2)}</p>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Daily income</p>
                  </div>
                  <div className="text-center">
                    <p className="text-emerald-600 font-bold text-sm">Rs. {(plan.minAmount * plan.dailyProfitPercent / 100 * plan.durationDays).toFixed(2)}</p>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Total income</p>
                  </div>
                </div>

                <button
                  onClick={() => handleInvest(plan.id)}
                  disabled={investing === plan.id}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                >
                  {investing === plan.id ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mx-auto"
                    />
                  ) : (
                    'Rental'
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-bold">Coming Soon</p>
          <p className="text-slate-400 text-xs mt-1">New high-yield plans are on the way!</p>
        </div>
      )}
    </div>
  );
}
