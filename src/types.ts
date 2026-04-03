export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  balance: number;
  totalInvested: number;
  totalWithdrawn: number;
  role: 'user' | 'admin';
  referrerId?: string;
  createdAt: string;
}

export interface InvestmentPlan {
  id: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  dailyProfitPercent: number;
  durationDays: number;
}

export interface InvestmentRecord {
  id?: string;
  userId: string;
  planId: string;
  planName: string;
  amount: number;
  dailyProfit: number;
  durationDays: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed';
  lastProfitClaim: string;
}

export interface DepositRequest {
  id?: string;
  userId: string;
  userEmail: string;
  amount: number;
  transactionId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  rejectionReason?: string;
}

export interface WithdrawalRequest {
  id?: string;
  userId: string;
  userEmail: string;
  amount: number;
  easyPaisaNumber: string;
  easyPaisaName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}
