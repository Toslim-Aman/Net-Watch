export const PILOT_AREAS = [
  {
    id: 'Kandirpar',
    name: 'Kandirpar',
    bnName: 'কান্দিরপাড়',
    zone: 'Commercial Hub',
    coords: [23.4607, 91.1809],
  },
  {
    id: 'Tomchom Bridge',
    name: 'Tomchom Bridge',
    bnName: 'টমছম ব্রিজ',
    zone: 'Transit Junction',
    coords: [23.4533, 91.1782],
  },
  {
    id: 'Shashongacha',
    name: 'Shashongacha',
    bnName: 'শাসনগাছা',
    zone: 'Bus Terminal & Residential',
    coords: [23.4718, 91.1686],
  },
  {
    id: 'Kotbari',
    name: 'Kotbari',
    bnName: 'কোটবাড়ি',
    zone: 'Education & Heritage Zone',
    coords: [23.4285, 91.1375],
  },
  {
    id: 'Dharmasagar',
    name: 'Dharmasagar',
    bnName: 'ধর্মসাগর',
    zone: 'Civic & Lakeside Area',
    coords: [23.4636, 91.1753],
  },
];

export const OPERATORS = [
  { id: 'Grameenphone', name: 'Grameenphone', short: 'GP', color: '#2563EB' },
  { id: 'Robi', name: 'Robi', short: 'Robi', color: '#DC2626' },
  { id: 'Banglalink', name: 'Banglalink', short: 'BL', color: '#F59E0B' },
  { id: 'Teletalk', name: 'Teletalk', short: 'TT', color: '#16A34A' },
];

export const ISSUE_TYPES = [
  'No Network',
  'Weak Signal',
  'Slow Internet',
  'Call Drop',
  'Cannot Make Calls',
  'Other',
];

export const ISSUE_TYPE_BN = {
  'No Network': 'নেটওয়ার্ক না থাকা (No Network)',
  'Weak Signal': 'দুর্বল সিগন্যাল (Weak Signal)',
  'Slow Internet': 'ধীরগতির ইন্টারনেট (Slow Internet)',
  'Call Drop': 'কল ড্রপ (Call Drop)',
  'Cannot Make Calls': 'কল করতে না পারা (Cannot Make Calls)',
  Other: 'অন্যান্য সমস্যা (Other)',
};

export const MIN_REPORTS_THRESHOLD = 3;

export const STATUS_CONFIG = {
  good: {
    key: 'good',
    label: 'Good',
    description: 'Good reported experience',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-[#16A34A]',
    borderAccent: 'border-l-[#16A34A]',
    barColor: '#16A34A',
  },
  moderate: {
    key: 'moderate',
    label: 'Moderate',
    description: 'Moderate reported experience',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-[#F59E0B]',
    borderAccent: 'border-l-[#F59E0B]',
    barColor: '#F59E0B',
  },
  poor: {
    key: 'poor',
    label: 'Poor',
    description: 'Poor reported experience',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-[#DC2626]',
    borderAccent: 'border-l-[#DC2626]',
    barColor: '#DC2626',
  },
  insufficient: {
    key: 'insufficient',
    label: 'Insufficient Data',
    description: 'Insufficient community reports',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    dotClass: 'bg-slate-400',
    borderAccent: 'border-l-slate-300',
    barColor: '#94A3B8',
  },
};

export const RATING_LABELS = {
  1: 'Very Poor',
  2: 'Poor',
  3: 'Fair',
  4: 'Good',
  5: 'Excellent',
};
