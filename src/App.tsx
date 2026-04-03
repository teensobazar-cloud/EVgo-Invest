import { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home as HomeIcon, 
  Zap, 
  Users, 
  User, 
  ShieldCheck,
  Loader2
} from 'lucide-react';

// Components
import Home from './components/Home';
import InvestmentPlans from './components/InvestmentPlans';
import Team from './components/Team';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import Auth from './components/Auth';
import AutoProfitManager from './components/AutoProfitManager';
import MyPackages from './components/MyPackages';
import { History } from 'lucide-react';

// Error Handling
function handleFirestoreError(error: any) {
  console.error('Firestore Error:', error);
}

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'product' | 'packages' | 'team' | 'my' | 'admin'>('home');

  useEffect(() => {
    // Capture referral ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const refId = urlParams.get('ref');
    if (refId) {
      localStorage.setItem('evgo_referrer', refId);
    }

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Check/Create Profile
        const userRef = doc(db, 'users', u.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          const referrerId = localStorage.getItem('evgo_referrer');
          const newProfile: UserProfile = {
            uid: u.uid,
            email: u.email || '',
            displayName: u.displayName || 'Investor',
            balance: 0,
            totalInvested: 0,
            totalWithdrawn: 0,
            role: u.email === 'teensobazar@gmail.com' ? 'admin' : 'user',
            createdAt: new Date().toISOString(),
            ...(referrerId ? { referrerId } : {})
          };
          await setDoc(userRef, newProfile);
          setProfile(newProfile);
          localStorage.removeItem('evgo_referrer');
        }

        // Listen for profile changes
        const unsubProfile = onSnapshot(userRef, (doc) => {
          if (doc.exists()) {
            setProfile(doc.data() as UserProfile);
          }
        }, handleFirestoreError);

        setLoading(false);
        return () => unsubProfile();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 className="w-12 h-12 text-emerald-600" />
        </motion.div>
        <p className="mt-4 text-slate-500 font-bold animate-pulse">Loading EVgo...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-0 md:pl-64">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-50">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight">EVgo</h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem 
            active={activeTab === 'home'} 
            onClick={() => setActiveTab('home')} 
            icon={<HomeIcon className="w-5 h-5" />} 
            label="Home" 
          />
          <SidebarItem 
            active={activeTab === 'product'} 
            onClick={() => setActiveTab('product')} 
            icon={<Zap className="w-5 h-5" />} 
            label="Product" 
          />
          <SidebarItem 
            active={activeTab === 'packages'} 
            onClick={() => setActiveTab('packages')} 
            icon={<History className="w-5 h-5" />} 
            label="My Package" 
          />
          <SidebarItem 
            active={activeTab === 'team'} 
            onClick={() => setActiveTab('team')} 
            icon={<Users className="w-5 h-5" />} 
            label="Team" 
          />
          <SidebarItem 
            active={activeTab === 'my'} 
            onClick={() => setActiveTab('my')} 
            icon={<User className="w-5 h-5" />} 
            label="My" 
          />
          {profile?.role === 'admin' && (
            <SidebarItem 
              active={activeTab === 'admin'} 
              onClick={() => setActiveTab('admin')} 
              icon={<ShieldCheck className="w-5 h-5" />} 
              label="Admin" 
            />
          )}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1 truncate">
              <p className="text-xs font-bold text-slate-800 truncate">{profile?.displayName}</p>
              <p className="text-[10px] text-slate-500 truncate">{profile?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between z-50">
        <MobileNavItem 
          active={activeTab === 'home'} 
          onClick={() => setActiveTab('home')} 
          icon={<HomeIcon className="w-6 h-6" />} 
          label="Home"
        />
        <MobileNavItem 
          active={activeTab === 'product'} 
          onClick={() => setActiveTab('product')} 
          icon={<Zap className="w-6 h-6" />} 
          label="Product"
        />
        <MobileNavItem 
          active={activeTab === 'packages'} 
          onClick={() => setActiveTab('packages')} 
          icon={<History className="w-6 h-6" />} 
          label="Package"
        />
        <MobileNavItem 
          active={activeTab === 'team'} 
          onClick={() => setActiveTab('team')} 
          icon={<Users className="w-6 h-6" />} 
          label="Team"
        />
        <MobileNavItem 
          active={activeTab === 'my'} 
          onClick={() => setActiveTab('my')} 
          icon={<User className="w-6 h-6" />} 
          label="My"
        />
      </nav>

      {/* Main Content */}
      <main className="max-w-xl mx-auto p-4 md:p-8 pt-6 md:pt-8">
        <AutoProfitManager profile={profile} />
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'home' && <Home profile={profile} setActiveTab={setActiveTab} />}
            {activeTab === 'product' && <InvestmentPlans profile={profile} />}
            {activeTab === 'packages' && <MyPackages profile={profile} />}
            {activeTab === 'team' && <Team profile={profile} />}
            {activeTab === 'my' && <Dashboard profile={profile} setActiveTab={setActiveTab} />}
            {activeTab === 'admin' && profile?.role === 'admin' && <AdminDashboard />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function SidebarItem({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all ${
        active 
          ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' 
          : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
      }`}
    >
      {icon}
      <span className="font-bold text-sm">{label}</span>
    </button>
  );
}

function MobileNavItem({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center gap-1"
    >
      <div className={`p-2 rounded-xl transition-all ${
        active ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'text-slate-400'
      }`}>
        {icon}
      </div>
      <span className={`text-[10px] font-bold ${active ? 'text-emerald-600' : 'text-slate-400'}`}>{label}</span>
    </button>
  );
}
