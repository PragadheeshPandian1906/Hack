import type { Scholarship } from '../constants/data';

export function checkEligibility(profile: any, scholarship: Scholarship) {
  const cgpa = Number(profile?.cgpa || 0);
  const income = Number(profile?.annualIncome || 0);
  const checks = [
    { label: 'Academic requirement', passed: cgpa >= scholarship.minimumCgpa, detail: `${cgpa || 'No CGPA'} / minimum ${scholarship.minimumCgpa}` },
    { label: 'Family income requirement', passed: !income || income <= scholarship.maximumIncome, detail: income ? `₹${income.toLocaleString()} / ₹${scholarship.maximumIncome.toLocaleString()}` : 'Income not provided' },
  ];
  return { eligible: checks.every((check) => check.passed), checks };
}
