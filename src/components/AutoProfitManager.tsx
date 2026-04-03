import { useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, InvestmentRecord } from '../types';

interface AutoProfitManagerProps {
  profile: UserProfile | null;
}

export default function AutoProfitManager({ profile }: AutoProfitManagerProps) {
  useEffect(() => {
    if (!profile) return;

    const q = query(
      collection(db, 'investments'),
      where('userId', '==', profile.uid),
      where('status', '==', 'active')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const now = new Date();
      
      for (const change of snapshot.docChanges()) {
        if (change.type === 'added' || change.type === 'modified') {
          const inv = { id: change.doc.id, ...change.doc.data() } as InvestmentRecord;
          
          const lastClaim = new Date(inv.lastProfitClaim || inv.startDate);
          const diffTime = now.getTime() - lastClaim.getTime();
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays >= 1) {
            try {
              const profitToClaim = inv.dailyProfit * diffDays;
              const newLastClaim = new Date(lastClaim.getTime() + diffDays * 24 * 60 * 60 * 1000);

              // Update investment first to prevent double claiming if the snapshot fires again
              await updateDoc(doc(db, 'investments', inv.id!), {
                lastProfitClaim: newLastClaim.toISOString()
              });

              // Update user balance
              await updateDoc(doc(db, 'users', profile.uid), {
                balance: increment(profitToClaim)
              });

              console.log(`Auto-claimed Rs. ${profitToClaim} for investment ${inv.id}`);
            } catch (error) {
              console.error('Error in auto-claim:', error);
            }
          }
        }
      }
    });

    return () => unsubscribe();
  }, [profile?.uid]);

  return null;
}
