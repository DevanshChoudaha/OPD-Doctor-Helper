import { useMemo } from 'react';

export interface AgeDisplay {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  display: string;       // "3 years 4 months" or "8 months" or "22 days"
  isInfant: boolean;     // < 12 months
  isNeonate: boolean;    // < 28 days
}

export function calculateAge(dob: string, referenceDate?: string): AgeDisplay | null {
  if (!dob) return null;

  const birth = new Date(dob);
  const ref = referenceDate ? new Date(referenceDate) : new Date();

  if (isNaN(birth.getTime())) return null;

  let years = ref.getFullYear() - birth.getFullYear();
  let months = ref.getMonth() - birth.getMonth();
  let days = ref.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(ref.getFullYear(), ref.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const totalMonths = years * 12 + months;

  let display: string;
  if (days < 28 && totalMonths === 0) {
    display = `${days} day${days !== 1 ? 's' : ''}`;
  } else if (totalMonths < 12) {
    display = months > 0 || days > 0
      ? `${totalMonths} month${totalMonths !== 1 ? 's' : ''}`
      : `${days} day${days !== 1 ? 's' : ''}`;
  } else if (months === 0) {
    display = `${years} year${years !== 1 ? 's' : ''}`;
  } else {
    display = `${years} year${years !== 1 ? 's' : ''} ${months} month${months !== 1 ? 's' : ''}`;
  }

  return {
    years,
    months,
    days,
    totalMonths,
    display,
    isInfant: totalMonths < 12,
    isNeonate: totalMonths === 0 && days < 28,
  };
}

export function useAgeCalc(dob: string) {
  return useMemo(() => calculateAge(dob), [dob]);
}
