import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, DepositRequest } from '../types';
import { motion } from 'motion/react';
import { 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Headset, 
  Code, 
  Send, 
  ChevronRight,
  Zap
} from 'lucide-react';
import { cn } from '../lib/utils';

interface HomeProps {
  profile: UserProfile | null;
  setActiveTab: (tab: any) => void;
}

export default function Home({ profile, setActiveTab }: HomeProps) {
  const [recentDeposits, setRecentDeposits] = useState<DepositRequest[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'deposits'), orderBy('createdAt', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRecentDeposits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DepositRequest)));
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=800" 
          alt="EV Charging"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
          <div>
            <h2 className="text-2xl font-bold text-white">EVgo Fast Charging</h2>
            <p className="text-emerald-400 text-sm font-medium">Invest in the future of energy</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-2">
        <QuickActionButton 
          icon={<ArrowDownCircle className="w-6 h-6 text-emerald-600" />} 
          label="Recharge" 
          onClick={() => setActiveTab('my')}
        />
        <QuickActionButton 
          icon={<ArrowUpCircle className="w-6 h-6 text-emerald-600" />} 
          label="Withdraw" 
          onClick={() => setActiveTab('my')}
        />
        <QuickActionButton 
          icon={<Headset className="w-6 h-6 text-emerald-600" />} 
          label="Service" 
          onClick={() => window.open('https://t.me/evgo_support', '_blank')}
        />
        <QuickActionButton 
          icon={<Code className="w-6 h-6 text-emerald-600" />} 
          label="Developers" 
          onClick={() => {}}
        />
      </div>

      {/* Telegram Link */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
            <Send className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Enter Telegram Channel</p>
            <p className="text-xs text-slate-500">Follow the latest news every day</p>
          </div>
        </div>
        <button 
          onClick={() => window.open('https://t.me/evgo_official', '_blank')}
          className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-md shadow-emerald-600/20"
        >
          GO
        </button>
      </div>

      {/* Recent Activity */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-slate-600 px-1">Recent Activity</h3>
        <div className="space-y-2">
          {recentDeposits.map((dep, i) => (
            <motion.div 
              key={dep.id || i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3 shadow-sm"
            >
              <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                <Zap className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-800">
                  {dep.userEmail.split('@')[0].slice(0, 3)}***{dep.userEmail.split('@')[0].slice(-2)}
                </p>
                <p className="text-[10px] text-slate-500">Recharged {dep.amount} PKR successful</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuickActionButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 shadow-sm hover:bg-slate-50 transition-colors"
    >
      {icon}
      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">{label}</span>
    </button>
  );
}
