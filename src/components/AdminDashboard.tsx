import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, increment, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DepositRequest, WithdrawalRequest, UserProfile, InvestmentRecord } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Clock,
  Search,
  Users as UsersIcon,
  TrendingUp,
  History,
  Edit2,
  Trash2,
  ChevronRight,
  Wallet,
  Zap
} from 'lucide-react';
import { cn } from '../lib/utils';
import { format, parseISO } from 'date-fns';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: (window as any).firebaseAuth?.currentUser?.uid,
      email: (window as any).firebaseAuth?.currentUser?.email,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

type AdminTab = 'deposits' | 'withdrawals' | 'users' | 'investments' | 'history';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('deposits');
  const [pendingDeposits, setPendingDeposits] = useState<DepositRequest[]>([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allInvestments, setAllInvestments] = useState<InvestmentRecord[]>([]);
  const [history, setHistory] = useState<(DepositRequest | WithdrawalRequest)[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<{ id: string; balance: number } | null>(null);
  const [editingInvestment, setEditingInvestment] = useState<{ id: string; profit: number } | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    // Pending Deposits
    const qDep = query(collection(db, 'deposits'), where('status', '==', 'pending'), orderBy('createdAt', 'asc'));
    const unsubDep = onSnapshot(qDep, (snapshot) => {
      setPendingDeposits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DepositRequest)));
    });

    // Pending Withdrawals
    const qWith = query(collection(db, 'withdrawals'), where('status', '==', 'pending'), orderBy('createdAt', 'asc'));
    const unsubWith = onSnapshot(qWith, (snapshot) => {
      setPendingWithdrawals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest)));
    });

    // All Users
    const qUsers = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubUsers = onSnapshot(qUsers, (snapshot) => {
      setAllUsers(snapshot.docs.map(doc => ({ ...doc.data() } as UserProfile)));
    });

    // All Investments
    const qInv = query(collection(db, 'investments'), orderBy('startDate', 'desc'));
    const unsubInv = onSnapshot(qInv, (snapshot) => {
      setAllInvestments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as InvestmentRecord)));
    });

    // History (Approved/Rejected)
    const qHistoryDep = query(collection(db, 'deposits'), where('status', '!=', 'pending'));
    const qHistoryWith = query(collection(db, 'withdrawals'), where('status', '!=', 'pending'));
    
    const unsubHistoryDep = onSnapshot(qHistoryDep, (snapshot) => {
      const depHistory = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DepositRequest));
      setHistory(prev => {
        const filtered = prev.filter(item => !('transactionId' in item));
        return [...filtered, ...depHistory].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      });
    });

    const unsubHistoryWith = onSnapshot(qHistoryWith, (snapshot) => {
      const withHistory = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest));
      setHistory(prev => {
        const filtered = prev.filter(item => 'transactionId' in item);
        return [...filtered, ...withHistory].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      });
      setLoading(false);
    });

    return () => {
      unsubDep();
      unsubWith();
      unsubUsers();
      unsubInv();
      unsubHistoryDep();
      unsubHistoryWith();
    };
  }, []);

  const handleUpdateUserBalance = async () => {
    if (!editingUser || !editValue) return;
    try {
      const userRef = doc(db, 'users', editingUser.id);
      if (editValue.startsWith('+')) {
        await updateDoc(userRef, { balance: increment(parseFloat(editValue.slice(1))) });
      } else if (editValue.startsWith('-')) {
        await updateDoc(userRef, { balance: increment(-parseFloat(editValue.slice(1))) });
      } else {
        await updateDoc(userRef, { balance: parseFloat(editValue) });
      }
      setEditingUser(null);
      setEditValue('');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${editingUser.id}`);
    }
  };

  const handleUpdateInvestmentProfit = async () => {
    if (!editingInvestment || !editValue) return;
    try {
      await updateDoc(doc(db, 'investments', editingInvestment.id), { dailyProfit: parseFloat(editValue) });
      setEditingInvestment(null);
      setEditValue('');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `investments/${editingInvestment.id}`);
    }
  };

  const approveDeposit = async (deposit: DepositRequest) => {
    if (!deposit.id) return;
    try {
      await updateDoc(doc(db, 'deposits', deposit.id), { status: 'approved' });
      await updateDoc(doc(db, 'users', deposit.userId), { balance: increment(deposit.amount) });
      alert('Deposit approved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `deposits/${deposit.id}`);
    }
  };

  const rejectDeposit = async (deposit: DepositRequest) => {
    if (!deposit.id) return;
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    try {
      await updateDoc(doc(db, 'deposits', deposit.id), { status: 'rejected', rejectionReason: reason });
      alert('Deposit rejected!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `deposits/${deposit.id}`);
    }
  };

  const approveWithdrawal = async (withdrawal: WithdrawalRequest) => {
    if (!withdrawal.id) return;
    try {
      await updateDoc(doc(db, 'withdrawals', withdrawal.id), { status: 'approved' });
      alert('Withdrawal approved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `withdrawals/${withdrawal.id}`);
    }
  };

  const rejectWithdrawal = async (withdrawal: WithdrawalRequest) => {
    if (!withdrawal.id) return;
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    try {
      await updateDoc(doc(db, 'withdrawals', withdrawal.id), { status: 'rejected', rejectionReason: reason });
      await updateDoc(doc(db, 'users', withdrawal.userId), { balance: increment(withdrawal.amount), totalWithdrawn: increment(-withdrawal.amount) });
      alert('Withdrawal rejected and refunded!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `withdrawals/${withdrawal.id}`);
    }
  };

  if (loading) return null;

  const filteredUsers = allUsers.filter(u => u.email.toLowerCase().includes(searchQuery.toLowerCase()) || u.uid.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredInvestments = allInvestments.filter(i => i.userId.toLowerCase().includes(searchQuery.toLowerCase()) || i.planName.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-8 pb-24">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
          <ShieldCheck className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Admin Control</h2>
          <p className="text-slate-500 text-sm">Full platform management.</p>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={allUsers.length.toString()} icon={<UsersIcon className="w-4 h-4" />} color="bg-blue-50 text-blue-600" />
        <StatCard label="Total Balance" value={`Rs. ${allUsers.reduce((acc, u) => acc + u.balance, 0).toFixed(0)}`} icon={<Wallet className="w-4 h-4" />} color="bg-emerald-50 text-emerald-600" />
        <StatCard label="Total Invested" value={`Rs. ${allUsers.reduce((acc, u) => acc + u.totalInvested, 0).toFixed(0)}`} icon={<Zap className="w-4 h-4" />} color="bg-amber-50 text-amber-600" />
        <StatCard label="Total Withdrawn" value={`Rs. ${allUsers.reduce((acc, u) => acc + u.totalWithdrawn, 0).toFixed(0)}`} icon={<ArrowUpCircle className="w-4 h-4" />} color="bg-rose-50 text-rose-600" />
      </div>

      {/* Admin Tabs */}
      <div className="flex bg-white rounded-2xl p-1 shadow-sm border border-slate-200 overflow-x-auto no-scrollbar">
        <TabButton active={activeTab === 'deposits'} onClick={() => setActiveTab('deposits')} icon={<ArrowDownCircle className="w-4 h-4" />} label="Deposits" count={pendingDeposits.length} />
        <TabButton active={activeTab === 'withdrawals'} onClick={() => setActiveTab('withdrawals')} icon={<ArrowUpCircle className="w-4 h-4" />} label="Withdrawals" count={pendingWithdrawals.length} />
        <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<UsersIcon className="w-4 h-4" />} label="Users" />
        <TabButton active={activeTab === 'investments'} onClick={() => setActiveTab('investments')} icon={<TrendingUp className="w-4 h-4" />} label="Investments" />
        <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History className="w-4 h-4" />} label="History" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Search Bar for Users and Investments */}
          {(activeTab === 'users' || activeTab === 'investments') && (
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text"
                placeholder="Search by email or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
              />
            </div>
          )}

          {activeTab === 'deposits' && (
            <div className="space-y-3">
              {pendingDeposits.length === 0 ? <EmptyState label="No pending deposits" /> : pendingDeposits.map(dep => (
                <TransactionCard 
                  key={dep.id}
                  title={`Rs. ${dep.amount}`}
                  subtitle={dep.userEmail}
                  badge={`TID: ${dep.transactionId}`}
                  onApprove={() => approveDeposit(dep)}
                  onReject={() => rejectDeposit(dep)}
                />
              ))}
            </div>
          )}

          {activeTab === 'withdrawals' && (
            <div className="space-y-3">
              {pendingWithdrawals.length === 0 ? <EmptyState label="No pending withdrawals" /> : pendingWithdrawals.map(wit => (
                <TransactionCard 
                  key={wit.id}
                  title={`Rs. ${wit.amount}`}
                  subtitle={`${wit.easyPaisaName} (${wit.easyPaisaNumber})`}
                  badge={wit.userEmail}
                  onApprove={() => approveWithdrawal(wit)}
                  onReject={() => rejectWithdrawal(wit)}
                />
              ))}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-3">
              {filteredUsers.map(user => (
                <div key={user.uid} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{user.displayName}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded font-bold">Bal: Rs. {user.balance.toFixed(2)}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold uppercase">{user.role}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setEditingUser({ id: user.uid, balance: user.balance });
                      setEditValue(user.balance.toString());
                    }}
                    className="p-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'investments' && (
            <div className="space-y-3">
              {filteredInvestments.map(inv => (
                <div key={inv.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <Zap className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{inv.planName}</p>
                        <p className="text-[10px] text-slate-500">User: {inv.userId.slice(0, 8)}...</p>
                      </div>
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded uppercase",
                      inv.status === 'active' ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"
                    )}>
                      {inv.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-50">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Amount</p>
                      <p className="text-sm font-black text-slate-800">Rs. {inv.amount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Daily Profit</p>
                      <p className="text-sm font-black text-emerald-600">Rs. {inv.dailyProfit.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button 
                      onClick={() => {
                        setEditingInvestment({ id: inv.id!, profit: inv.dailyProfit });
                        setEditValue(inv.dailyProfit.toString());
                      }}
                      className="flex-1 py-2 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-xl hover:bg-emerald-100 transition-colors"
                    >
                      Edit Profit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              {history.map((item, i) => {
                const isDeposit = 'transactionId' in item;
                return (
                  <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm opacity-80">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        isDeposit ? "bg-emerald-50" : "bg-amber-50"
                      )}>
                        {isDeposit ? <ArrowDownCircle className="w-5 h-5 text-emerald-600" /> : <ArrowUpCircle className="w-5 h-5 text-amber-600" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{isDeposit ? 'Recharge' : 'Withdrawal'}</p>
                        <p className="text-[10px] text-slate-500">{item.userEmail}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-800">Rs. {item.amount}</p>
                      <span className={cn(
                        "text-[10px] font-bold uppercase",
                        item.status === 'approved' ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Edit User Balance Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-800 mb-4">Edit User Balance</h3>
            <p className="text-xs text-slate-500 mb-4">Current: Rs. {editingUser.balance.toFixed(2)}</p>
            <input 
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              placeholder="Enter amount (e.g. 500 or +100)"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold mb-6 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setEditingUser(null)}
                className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateUserBalance}
                className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-600/20"
              >
                Update
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Investment Profit Modal */}
      {editingInvestment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-800 mb-4">Edit Daily Profit</h3>
            <p className="text-xs text-slate-500 mb-4">Current: Rs. {editingInvestment.profit.toFixed(2)}</p>
            <input 
              type="number"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              placeholder="Enter daily profit"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold mb-6 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setEditingInvestment(null)}
                className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateInvestmentProfit}
                className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-600/20"
              >
                Update
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", color)}>
        {icon}
      </div>
      <p className="text-[10px] text-slate-400 uppercase font-bold">{label}</p>
      <p className="text-sm font-black text-slate-800 truncate">{value}</p>
    </div>
  );
}

function TabButton({ active, onClick, icon, label, count }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; count?: number }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0",
        active ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20" : "text-slate-400 hover:text-slate-600"
      )}
    >
      {icon}
      {label}
      {count !== undefined && count > 0 && (
        <span className={cn(
          "w-5 h-5 rounded-full flex items-center justify-center text-[10px]",
          active ? "bg-white text-emerald-600" : "bg-emerald-600 text-white"
        )}>
          {count}
        </span>
      )}
    </button>
  );
}

function TransactionCard({ title, subtitle, badge, onApprove, onReject }: { title: string; subtitle: string; badge: string; onApprove: () => void; onReject: () => void }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg font-black text-slate-800">{title}</span>
            <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-500 uppercase tracking-tighter">{badge}</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">{subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onReject}
            className="flex-1 sm:flex-none px-4 py-2 bg-rose-50 text-rose-600 font-bold rounded-xl text-xs hover:bg-rose-100 transition-colors"
          >
            Reject
          </button>
          <button 
            onClick={onApprove}
            className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-600/10"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center">
      <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
      <p className="text-slate-500 text-sm font-bold">{label}</p>
    </div>
  );
}

