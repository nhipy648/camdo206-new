import { differenceInDays, differenceInMonths, parseISO } from 'date-fns';

export const calculateInterest = (
  principal: number,
  rate: number,
  type: 'daily' | 'monthly',
  startDate: string,
  endDate: string = new Date().toISOString()
) => {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  
  if (type === 'daily') {
    const days = Math.max(0, differenceInDays(end, start));
    const interest = principal * (rate / 100) * days;
    return { interest, period: days, unit: 'ngày' };
  } else {
    const months = Math.max(0, differenceInMonths(end, start));
    // If less than a month, maybe charge for 1 month or proportional? 
    // Usually pawn shops charge full month if it's over a few days.
    // Let's stick to simple monthly for now.
    const interest = principal * (rate / 100) * months;
    return { interest, period: months, unit: 'tháng' };
  }
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};
