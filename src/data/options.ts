export const CONSTITUTIONS = [
  'Foreign Company Registered (in India)', 'Foreign Limited Liability Partnership', 'Government Department',
  'Hindu Undivided Family', 'Limited Liability Partnership', 'Local Authority', 'One Person Company', 'Partnership',
  'Private Limited Company', 'Proprietorship', 'Public Limited Company', 'Public Sector Undertaking',
  'Society/Club/Trust/Association of Persons', 'Statutory Body', 'Unlimited Company', 'Others',
];
export const LLP = 'Limited Liability Partnership';
export const FLLP = 'Foreign Limited Liability Partnership';
export const OPC = 'One Person Company';
export const COMPANIES = ['Private Limited Company', 'Public Limited Company', 'Unlimited Company', OPC];
/** Signing with a DSC is compulsory for these. */
export const DSC_ONLY = [...COMPANIES, 'Foreign Company Registered (in India)', LLP, FLLP];

export function stakeholderTitle(constitution: string): string {
  if (constitution === 'Proprietorship' || !constitution) return 'Proprietor';
  if (['Partnership', LLP, FLLP].includes(constitution)) return 'Partner';
  if (constitution === 'Hindu Undivided Family') return 'Karta';
  if (COMPANIES.includes(constitution)) return 'Director';
  if (constitution.startsWith('Foreign Company')) return 'Authorized Person in charge in India';
  if (constitution.startsWith('Society')) return 'Member of Managing Committee';
  return 'Person in Charge';
}

export const REASON = {
  ecom95: 'E-commerce operator- Person liable to pay tax u/s 9(5)',
  rule14b: 'Taxable person supplying through e-Commerce portal',
  voluntary: 'Voluntary Basis',
  isd: 'Input Service Distributor',
  sezUnit: 'SEZ Unit',
  sezDev: 'SEZ Developer',
};
export const REASONS = [
  'Crossing the Threshold', 'Inter-State supply', 'Liability to pay tax as recipient of goods or services u/s 9(3) or 9(4)',
  'Transfer of business which includes change in the ownership of business (if transferee is not a registered entity)',
  'Death of the proprietor (if the successor is not a registered entity)', 'De-merger', 'Change in constitution of business',
  'Merger /amalgamation of two or more registered persons', REASON.ecom95, REASON.rule14b, REASON.voluntary, REASON.isd,
  'Persons supplying goods and/or services on behalf of other taxable person(s)', REASON.sezUnit, REASON.sezDev,
  'Insolvency Resolution Professional/Resolution Professional appointed under IBC for CIRP', 'Others (Not covered above)',
];

export const CIN = 'Corporate Identity Number/Foreign Company Registration Number';
export const EXISTING_TYPES = [
  'GSTIN', 'Registration number under Value Added Tax', 'Professional tax registration number', CIN,
  'Limited Liability Partnership Identification Number/Foreign Limited Liability Partnership Identification Number',
  'Importer/ Exporter Code Number', 'Professional tax enrolment registration number',
  'Registration number under Shops and Establishment Act', 'Temporary ID, if any', 'Others (Please specify)',
];

export const SEZ_NAMES = [
  'Adani Port and Special Economic Zone / (Gujarat)', 'MEPZ Special Economic Zone / (Tamil Nadu)',
  'Noida Special Economic Zone / (Uttar Pradesh)', 'SEEPZ Special Economic Zone / (Maharashtra)',
  'Visakhapatnam Special Economic Zone / (Andhra Pradesh)',
];

export function constitutionProofs(constitution: string): string[] {
  if (constitution === 'Partnership') return ['Partnership Deed'];
  if (COMPANIES.includes(constitution) || constitution === LLP) return ['Certificate of Incorporation'];
  if (constitution === FLLP || constitution.startsWith('Foreign Company')) return ['Certificate for Establishment'];
  if (constitution.startsWith('Society')) return ['Trust Deed', 'Registration Certificate'];
  return ['Any proof substantiating Constitution'];
}

export const COMPOSITION_A = [
  ['compManufacturer', 'Manufacturers, other than manufacturers of such goods as may be notified by the Government for which option is not available'],
  ['compSupplier', 'Suppliers making supplies referred to in clause (b) of paragraph 6 of Schedule II'],
  ['compOther', 'Any other supplier eligible for composition levy falling in Section 10(1)'],
] as const;

export const SIGNATORY_PROOFS = ['Letter of Authorisation', 'Copy of resolution passed by BoD / Managing Committee and Acceptance letter'];

export const POSSESSIONS = ['Consent', 'Leased', 'Own', 'Rented', 'Shared', 'Others'];
export const POSSESSION_14B = "E-commerce Operator's Warehouse under Rule 14B";
export function premisesProofs(possession: string): string[] {
  const own = ['Electricity Bill', 'Legal ownership document', 'Municipal Khata Copy', 'Property Tax Receipt'];
  if (possession === 'Rented' || possession === 'Leased') return ['Rent / Lease agreement', 'Rent receipt with NOC (In case of no/expired agreement)', ...own];
  if (possession === 'Consent' || possession === 'Shared') return ['Consent Letter', ...own];
  if (possession === 'Others') return ['Legal ownership document'];
  return own;
}

export const ACTIVITIES = [
  'Authorized Economic Operator (AEO)', 'Bonded Warehouse', 'Co-working Space', 'Electronic Hardware Technology Park (EHTP Unit)',
  'Export Oriented Unit (EOU)', 'Export', 'Factory / Manufacturing', 'Health and Fitness Club', 'Import',
  'Leasing, renting or hiring of motor vehicles, vessels or aircraft', 'Office / Sale Office', 'Recipient of services as an ISD',
  'Renting/Leasing of immovable property', 'Retail Business', 'Software Technology Park (STP Unit)', 'Supplier of Services',
  'Warehouse / Depot', 'Wholesale Business', 'Works Contract', 'Others',
];
export const ACTIVITY_14B = 'Supply of goods exclusively through electronic commerce operator under Rule 14B';
/** The portal greys these out for composition taxpayers. */
export const NOT_FOR_COMPOSITION = ['Export Oriented Unit (EOU)', 'Electronic Hardware Technology Park (EHTP Unit)', 'Software Technology Park (STP Unit)', 'Export', 'Supplier of Services'];

export const ACCOUNT_TYPES = ['Savings Account', 'Current Account', 'Cash Credit Account', 'Overdraft Account', 'Loan Account'];
export const EKYC_DOCS = ['Aadhaar Enrolment Number', 'Passport', 'EPIC (Voter ID Card)', 'KYC Form', 'Certificate Issued by Competent authority', 'Others'];
export const REP_DESIGNATIONS = ['Chartered Accountant', 'Cost Accountant', 'Company Secretary', 'Advocate', 'Employee', 'Relative', 'Others'];
export const COUNTRIES = ['India', 'Australia', 'Canada', 'France', 'Germany', 'Japan', 'Nepal', 'Singapore', 'Sri Lanka', 'United Arab Emirates', 'United Kingdom', 'United States'];

export const BEST = 'The Brihanmumbai Electric Supply and Transport Undertaking';
export const BOARDS: Record<string, string[]> = {
  'Andhra Pradesh': ['Andhra Pradesh Central Power Distribution Corporation Limited', 'Andhra Pradesh Eastern Power Distribution Company Limited', 'Andhra Pradesh Southern Power Distribution Company Limited'],
  Assam: ['Assam Power Distribution Company Limited'],
  Gujarat: ['Dakshin Gujarat Vij Company Limited', 'Madhya Gujarat Vij Company Limited', 'Paschim Gujarat Vij Company Limited', 'Torrent Power Limited', 'Uttar Gujarat Vij Company Limited'],
  Odisha: ['TP Central Odisha Distribution Limited', 'TP Northern Odisha Distribution Limited', 'TP Southern Odisha Distribution Limited', 'TP Western Odisha Distribution Limited'],
  Rajasthan: ['Ajmer Vidyut Vitran Nigam Limited', 'Jaipur Vidyut Vitran Nigam Limited', 'Jodhpur Vidyut Vitran Nigam Limited'],
  Maharashtra: ['Adani Electricity Mumbai Limited', 'Maharashtra State Electricity Distribution Company Limited', BEST, 'The Tata Power Company Limited'],
  'Madhya Pradesh': ['Madhya Pradesh Madhya Kshetra Vidyut Vitaran Company Limited', 'Madhya Pradesh Paschim Kshetra Vidyut Vitaran Company Limited', 'Madhya Pradesh Poorv Kshetra Vidyut Vitaran Company Limited'],
  'Tamil Nadu': ['Tamil Nadu Power Distribution Corporation Limited'],
  Karnataka: ['Bangalore Electricity Supply Company Limited', 'Hubli Electricity Supply Company Limited', 'Mangalore Electricity Supply Company Limited'],
  Delhi: ['BSES Rajdhani Power Limited', 'BSES Yamuna Power Limited', 'New Delhi Municipal Council', 'Tata Power Delhi Distribution Limited'],
};
/** The CA number is compulsory only in these States (guide, step 21(i)). */
export const CA_MANDATORY = ['Andhra Pradesh', 'Assam', 'Gujarat', 'Odisha', 'Rajasthan', 'Maharashtra', 'Madhya Pradesh'];
