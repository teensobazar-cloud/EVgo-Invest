import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile, InvestmentRecord, DepositRequest, WithdrawalRequest } from '../types';
import { motion } from 'motion/react';
import { 
  Wallet, 
  TrendingUp, 
  ArrowUpCircle, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  User, 
  History, 
  ShieldCheck, 
  LogOut,
  Zap,
  ArrowDownCircle,
  Lock,
  Coins
} from 'lucide-react';
import { format, parseISO, isSameDay } from 'date-fns';
import { cn } from '../lib/utils';
import { signOut } from 'firebase/auth';
import Deposit from './Deposit';
import Withdrawal from './Withdrawal';

interface DashboardProps {
  profile: UserProfile | null;
  setActiveTab: (tab: any) => void;
}

export default function Dashboard({ profile, setActiveTab }: DashboardProps) {
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!profile) return;

    const qDep = query(collection(db, 'deposits'), where('userId', '==', profile.uid));
    const unsubDep = onSnapshot(qDep, (snapshot) => {
      setDeposits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DepositRequest)));
    });

    const qWith = query(collection(db, 'withdrawals'), where('userId', '==', profile.uid));
    const unsubWith = onSnapshot(qWith, (snapshot) => {
      setWithdrawals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest)));
      setLoading(false);
    });

    return () => {
      unsubDep();
      unsubWith();
    };
  }, [profile]);

  if (loading) return null;

  if (showDeposit) return <Deposit profile={profile} onBack={() => setShowDeposit(false)} />;
  if (showWithdraw) return <Withdrawal profile={profile} onBack={() => setShowWithdraw(false)} />;
  if (showHistory) return <TransactionHistory deposits={deposits} withdrawals={withdrawals} onBack={() => setShowHistory(false)} />;

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <div className="bg-emerald-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 blur-3xl rounded-full" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30">
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{profile?.displayName}</h2>
              <p className="text-emerald-100 text-sm opacity-80">ID: {profile?.uid.slice(0, 8).toUpperCase()}</p>
              <p className="text-emerald-100 text-sm opacity-80">{profile?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider text-emerald-200 mb-1">Total Withdraw</p>
              <p className="text-lg font-black">{profile?.totalWithdrawn.toFixed(2)}</p>
            </div>
            <div className="text-center border-x border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-emerald-200 mb-1">Total Invested</p>
              <p className="text-lg font-black">{profile?.totalInvested.toFixed(2)}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider text-emerald-200 mb-1">Balance</p>
              <p className="text-lg font-black">{profile?.balance.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Balance & Actions Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1 font-bold">Total Invested</p>
              <p className="text-2xl font-black text-slate-800">{profile?.totalInvested.toFixed(2)} PKR</p>
            </div>
            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1 font-bold">Current Balance</p>
              <p className="text-2xl font-black text-emerald-600">{profile?.balance.toFixed(2)} PKR</p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => setShowDeposit(true)}
              className="flex-1 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors"
            >
              <ArrowDownCircle className="w-4 h-4" />
              Recharge
            </button>
            <button 
              onClick={() => setShowWithdraw(true)}
              className="flex-1 bg-white border border-emerald-600 text-emerald-600 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-emerald-50 transition-colors"
            >
              <ArrowUpCircle className="w-4 h-4" />
              Withdraw
            </button>
          </div>
        </div>
      </div>

      {/* Menu List */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <MenuItem icon={<User className="w-5 h-5 text-emerald-600" />} label="Account" onClick={() => {}} />
        <MenuItem icon={<History className="w-5 h-5 text-emerald-600" />} label="My Packages" onClick={() => setActiveTab('packages')} />
        <MenuItem icon={<History className="w-5 h-5 text-emerald-600" />} label="Withdraw Records" onClick={() => setShowHistory(true)} />
        <MenuItem icon={<ArrowDownCircle className="w-5 h-5 text-emerald-600" />} label="Recharge Record" onClick={() => setShowHistory(true)} />
        <MenuItem icon={<LogOut className="w-5 h-5 text-rose-500" />} label="Logout" onClick={() => signOut(auth)} />
      </div>
    </div>
  );
}

function MenuItem({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
    >
      <div className="flex items-center gap-4">
        {icon}
        <span className="text-sm font-bold text-slate-700">{label}</span>
      </div>
      <ChevronRight className="w-5 h-5 text-slate-300" />
    </button>
  );
}

function TransactionHistory({ deposits, withdrawals, onBack }: { deposits: DepositRequest[]; withdrawals: WithdrawalRequest[]; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 bg-white border border-slate-200 rounded-xl">
          <ChevronRight className="w-5 h-5 rotate-180" />
        </button>
        <h2 className="text-xl font-bold text-slate-800">Transaction History</h2>
      </div>

      <div className="space-y-4">
        {[...deposits, ...withdrawals].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((item, i) => {
          const isDeposit = 'transactionId' in item;
          return (
            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center",
                  isDeposit ? "bg-emerald-100" : "bg-amber-100"
                )}>
                  {isDeposit ? <ArrowDownCircle className="w-5 h-5 text-emerald-600" /> : <ArrowUpCircle className="w-5 h-5 text-amber-600" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{isDeposit ? 'Recharge' : 'Withdrawal'}</p>
                  <p className="text-[10px] text-slate-500">{format(parseISO(item.createdAt), 'MMM dd, yyyy HH:mm')}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={cn(
                  "text-sm font-black",
                  isDeposit ? "text-emerald-600" : "text-amber-600"
                )}>
                  {isDeposit ? '+' : '-'} Rs. {item.amount}
                </p>
                <p className={cn(
                  "text-[10px] font-bold uppercase",
                  item.status === 'approved' ? "text-emerald-500" : item.status === 'pending' ? "text-amber-500" : "text-rose-500"
                )}>
                  {item.status}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
