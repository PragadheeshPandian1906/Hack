import type { Scholarship } from '../constants/data';

export function checkEligibility(profile: any, scholarship: Scholarship) {
  const cgpa = Number(profile?.cgpa || 0);
  const income = Number(profile?.annualIncome || 0);
  const checks = [
    { label: 'Academic requirement', passed: cgpa >= scholarship.minimumCgpa, detail: `${cgpa || 'No CGPA'} / minimum ${scholarship.minimumCgpa}` },
    { label: 'Family income requirement', passed: !income || income <= scholarship.maximumIncome, detail: income ? `₹${income.toLocaleString()} / ₹${scholarship.maximumIncome.toLocaleString()}` : 'Income not provided' },
  ];
  const gender = String(profile?.gender || '');
  const genderRequirement = scholarship.genderEligibility || 'All genders';
  let genderPassed = true;
  let genderDetail = 'Open to all genders';
  if (genderRequirement !== 'All genders') {
    if (!gender || gender === 'Prefer not to say') {
      genderPassed = false;
      genderDetail = 'Incomplete information — gender eligibility cannot be confirmed.';
    } else if (genderRequirement === 'Women only') {
      genderPassed = gender === 'Female';
      genderDetail = genderPassed ? 'Gender requirement passed' : 'Not eligible — women-only scholarship.';
    } else if (genderRequirement === 'Men only') {
      genderPassed = gender === 'Male';
      genderDetail = genderPassed ? 'Gender requirement passed' : 'Not eligible — men-only scholarship.';
    } else if (genderRequirement === 'Transgender-specific') {
      genderPassed = gender === 'Transgender';
      genderDetail = genderPassed ? 'Gender requirement passed' : 'Not eligible — transgender-specific scholarship.';
    } else {
      genderPassed = true;
      genderDetail = 'Eligibility is defined by the official scholarship criteria.';
    }
  }
  checks.push({ label: 'Gender requirement', passed: genderPassed, detail: genderDetail });
  return { eligible: checks.every((check) => check.passed), checks };
}
