import { InvestmentPlan } from './types';

export const INVESTMENT_PLANS: InvestmentPlan[] = [
  {
    id: 'ev-500',
    name: 'EV-500',
    minAmount: 500,
    maxAmount: 500,
    dailyProfitPercent: 5, // Rs. 25
    durationDays: 30,
  },
  {
    id: 'ev-2000',
    name: 'EV-2000',
    minAmount: 2000,
    maxAmount: 2000,
    dailyProfitPercent: 5.5, // Rs. 110
    durationDays: 40,
  },
  {
    id: 'ev-5000',
    name: 'EV-5000',
    minAmount: 5000,
    maxAmount: 5000,
    dailyProfitPercent: 6, // Rs. 300
    durationDays: 50,
  },
  {
    id: 'ev-10000',
    name: 'EV-10000',
    minAmount: 10000,
    maxAmount: 10000,
    dailyProfitPercent: 7, // Rs. 700
    durationDays: 60,
  },
  {
    id: 'ev-25000',
    name: 'EV-25000',
    minAmount: 25000,
    maxAmount: 25000,
    dailyProfitPercent: 8, // Rs. 2000
    durationDays: 70,
  },
  {
    id: 'ev-50000',
    name: 'EV-50000',
    minAmount: 50000,
    maxAmount: 50000,
    dailyProfitPercent: 9, // Rs. 4500
    durationDays: 80,
  },
  {
    id: 'ev-100000',
    name: 'EV-100000',
    minAmount: 100000,
    maxAmount: 100000,
    dailyProfitPercent: 10, // Rs. 10000
    durationDays: 90,
  },
];

export const EASYPAISA_ACCOUNT = {
  number: '03411618839',
  name: 'Muhammmad Shoaib',
};
