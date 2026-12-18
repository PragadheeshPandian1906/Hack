export type Scholarship = {
  id: string;
  name: string;
  provider: string;
  category: string;
  awardAmount: number;
  deadline: string;
  minimumCgpa: number;
  maximumIncome: number;
  description: string;
  requiredDocuments: string[];
  genderEligibility?: 'All genders'|'Women only'|'Men only'|'Transgender-specific'|'Other officially defined eligibility';
};

export const mockScholarships: Scholarship[] = [
  {
    id: '1',
    name: 'National Merit Scholarship',
    provider: 'Ministry of Education',
    category: 'Merit',
    awardAmount: 50000,
    deadline: '2027-01-31',
    minimumCgpa: 8,
    maximumIncome: 300000,
    description: 'Supports high-achieving undergraduate students from financially modest households.',
    requiredDocuments: ['Income Certificate', 'Academic Marksheet', 'Aadhaar / Identity Proof'],
    genderEligibility: 'All genders',
  },
  {
    id: '2',
    name: 'Women in Engineering Grant',
    provider: 'Tech Foundation India',
    category: 'Engineering',
    awardAmount: 75000,
    deadline: '2027-02-15',
    minimumCgpa: 7.5,
    maximumIncome: 500000,
    description: 'Encourages women pursuing engineering and technology degrees.',
    requiredDocuments: ['Bonafide Certificate', 'Academic Marksheet', 'Bank Passbook'],
    genderEligibility: 'Women only',
  },
  {
    id: '3',
    name: 'State Sports Excellence Award',
    provider: 'State Youth Council',
    category: 'Sports',
    awardAmount: 40000,
    deadline: '2027-03-10',
    minimumCgpa: 6,
    maximumIncome: 450000,
    description: 'For students demonstrating outstanding achievement in recognized sports.',
    requiredDocuments: ['Sports Certificate', 'Academic Marksheet', 'Identity Proof'],
    genderEligibility: 'All genders',
  },
];
