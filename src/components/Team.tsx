import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, InvestmentRecord } from '../types';
import { motion } from 'motion/react';
import { 
  Users, 
  TrendingUp, 
  UserPlus, 
  Share2, 
  AlertCircle, 
  ChevronRight,
  Zap
} from 'lucide-react';
import { cn } from '../lib/utils';

interface TeamProps {
  profile: UserProfile | null;
}

export default function Team({ profile }: TeamProps) {
  const [referrals, setReferrals] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    
    const q = query(collection(db, 'users'), where('referrerId', '==', profile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReferrals(snapshot.docs.map(doc => doc.data() as UserProfile));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  const referralLink = `${window.location.origin}/auth?ref=${profile?.uid}`;

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    alert('Referral link copied to clipboard!');
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      {/* Referral Card */}
      <div className="bg-emerald-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 blur-3xl rounded-full" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <UserPlus className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Invite Friends</h2>
              <p className="text-emerald-100 text-sm">Earn 10% commission on every recharge</p>
            </div>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-2xl p-4 flex items-center justify-between">
            <div className="truncate flex-1 mr-4">
              <p className="text-[10px] uppercase tracking-wider text-emerald-200 mb-1">Your Referral Link</p>
              <p className="text-sm font-mono truncate">{referralLink}</p>
            </div>
            <button 
              onClick={copyReferralLink}
              className="bg-white text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-black/10 flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Copy
            </button>
          </div>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1 font-bold">Team Size</p>
          <p className="text-2xl font-black text-slate-800">{referrals.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1 font-bold">Team Income</p>
          <p className="text-2xl font-black text-emerald-600">Rs. 0.00</p>
        </div>
      </div>

      {/* Team List */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-600 px-1">Team Members</h3>
        {referrals.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-sm">No team members yet.</p>
            <p className="text-slate-400 text-xs mt-1">Share your link to build your team!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {referrals.map((ref, i) => (
              <div key={ref.uid} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                    <Zap className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{ref.displayName}</p>
                    <p className="text-xs text-slate-500">{ref.email.slice(0, 3)}***{ref.email.slice(-2)}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Commission Info */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
        <AlertCircle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold mb-1">Commission Structure:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Level 1: 10% of recharge amount</li>
            <li>Level 2: 5% of recharge amount</li>
            <li>Level 3: 2% of recharge amount</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
