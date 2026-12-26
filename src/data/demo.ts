/** Everything invented for the demo. No real person, PAN, GSTIN or account is meant; nothing leaves the browser. */
export const OTP = {
  mobile: '123456', email: '654321', // Part A: two different OTPs
  trn: '112233',                     // Part B login: one OTP for both
  autofill: '332211',                // auto-populate consent
  evc: '445566',                     // submit with EVC
  aadhaar: '778899',                 // e-KYC
};
export const DSC_PIN = '1234';

/** One PAN per situation in the guide. Any other valid PAN follows the plain path. */
export const DEMO_PAN = {
  plain: 'ABCPD1234E',
  existing: 'EAFPC0077B',
  turnover: 'AAAPT1111T',
  mismatch: 'AAAPM2222M',
  rule14a: 'AAAPR3333R',
  rule14b: 'AAAPB4444B',
  section29: 'AAAPS5555S',
};

export interface ExistingRegistration {
  state: string; arn: string; date: string; assigned: string; type: string; gstin: string; gstinStatus: string; status: string;
}
const APPROVED = 'Approved';
export const PAN_REGISTRATIONS: Record<string, ExistingRegistration[]> = {
  [DEMO_PAN.existing]: [
    { state: 'Tamil Nadu', arn: 'AA330824000101K', date: '07/08/2024', assigned: 'STATE', type: 'Normal', gstin: '33EAFPC0077B1ZC', gstinStatus: 'Active', status: APPROVED },
    { state: 'Karnataka', arn: 'AA291225000202L', date: '02/12/2025', assigned: 'CENTER', type: 'Normal', gstin: 'NA', gstinStatus: 'NA', status: 'Pending for Processing - Task is pending with the Tax Officer. Tax Officer is yet to act on the ARN.' },
    { state: 'Telangana', arn: 'AA360925000303M', date: '25/09/2025', assigned: 'STATE', type: 'Normal', gstin: 'NA', gstinStatus: 'NA', status: 'Rejected' },
  ],
  [DEMO_PAN.section29]: [
    { state: 'Tamil Nadu', arn: 'AA330824000505P', date: '11/08/2024', assigned: 'STATE', type: 'Normal', gstin: '33AAAPS5555S1ZQ', gstinStatus: 'Active', status: APPROVED },
  ],
};

/** GSTINs that "exist" for Indicate Existing Registrations, with their date of approval. */
export const GSTIN_APPROVAL: Record<string, string> = {
  '33EAFPC0077B1ZC': '07/08/2024', '33AAAPS5555S1ZQ': '11/08/2024', '07AAACD0001A1Z5': '01/07/2023',
};

/** Details behind the auto-populate consent of step 20. */
export const AUTOFILL = {
  gstin: '33EAFPC0077B1ZC', emailMask: 'ja********@example.com', mobileMask: '******0544',
  business: { tradeName: 'JASBIR TRADERS', constitution: 'Proprietorship', commencementDate: '01/08/2024' },
  promoter: {
    firstName: 'JASBIR', lastName: 'SINGH', fatherFirstName: 'HARPAL', fatherLastName: 'SINGH', dob: '10/08/1987', mobile: '9876500544',
    email: 'jasbir@example.com', gender: 'Male', designation: 'Proprietor', citizen: true, pan: 'EAFPC0077B', country: 'India',
  },
};

export const ECO_OPERATORS: Record<string, { name: string; state: string }> = {
  '07AAACE0720B1ZA': { name: 'Demo Bazaar Private Limited', state: 'Delhi' },
  '33AAACE0720B1ZF': { name: 'Demo Bazaar Private Limited', state: 'Tamil Nadu' },
};
export interface EcoAddress { building: string; road: string; landmark: string; locality: string; city: string; district: string; state: string; pin: string; lat: string; lng: string }
const eco = (building: string, road: string, landmark: string, locality: string, city: string, district: string, state: string, pin: string, lat: string, lng: string): EcoAddress =>
  ({ building, road, landmark, locality, city, district, state, pin, lat, lng });
export const ECO_ADDRESSES: EcoAddress[] = [
  eco('C-238', 'Unnamed Road', 'Demo Buildcon', 'Bawana', 'New Delhi', 'North Delhi', 'Delhi', '110040', '28.8011', '77.0342'),
  eco('1736', 'Kheri Road', 'Hanuman Mandir', 'Narela', 'New Delhi', 'North Delhi', 'Delhi', '110040', '28.8490', '77.0910'),
  eco('19', 'Street Number 5B', 'Demo Godown', 'Narela', 'New Delhi', 'North Delhi', 'Delhi', '110040', '28.8431', '77.0977'),
  eco('423', 'Lampur Road', 'Lampur Village Bus Stop', 'Narela', 'New Delhi', 'North Delhi', 'Delhi', '110040', '28.8527', '77.0929'),
  eco('12/4', 'Rajaji Salai', 'Beach Station', 'George Town', 'Chennai', 'Chennai', 'Tamil Nadu', '600001', '13.0921', '80.2885'),
  eco('77', 'North Beach Road', 'Harbour Gate 5', 'George Town', 'Chennai', 'Chennai', 'Tamil Nadu', '600001', '13.1002', '80.2920'),
];

/** GST practitioners for the enrolment ID search. */
export const PRACTITIONERS: Record<string, Record<string, string>> = {
  '331700000019GPC': { firstName: 'MEENA', middleName: '', lastName: 'RAMAN', designation: 'Chartered Accountant', mobile: '9876501234', email: 'meena.raman@example.com', pan: 'ABCPM4321K' },
  '071700000027GPD': { firstName: 'ARJUN', middleName: '', lastName: 'KAPOOR', designation: 'Advocate', mobile: '9876505678', email: 'arjun.kapoor@example.com', pan: 'ABCPA9876L' },
};

export interface Branch { ifsc: string; bank: string; state: string; district: string; city: string; branch: string }
const br = (ifsc: string, bank: string, state: string, district: string, city: string, branch: string): Branch => ({ ifsc, bank, state, district, city, branch });
export const BRANCHES: Branch[] = [
  br('DEMO0660023', 'DEMO MERCANTILE COOPERATIVE BANK', 'Gujarat', 'GANDHINAGAR', 'DEHGAM', 'SHOPPING CENTRE, DEHGAM-382305'),
  br('DEMO0600001', 'DEMO MERCANTILE COOPERATIVE BANK', 'Tamil Nadu', 'CHENNAI', 'CHENNAI', 'RAJAJI SALAI, CHENNAI-600001'),
  br('SMPL0110005', 'SAMPLE BANK OF INDIA', 'Delhi', 'CENTRAL DELHI', 'NEW DELHI', 'KAROL BAGH, NEW DELHI-110005'),
  br('SMPL0600040', 'SAMPLE BANK OF INDIA', 'Tamil Nadu', 'CHENNAI', 'CHENNAI', 'ANNA NAGAR, CHENNAI-600040'),
];
/** Known sample branches by name; any other well-formed IFSC gets a neutral sample answer. */
export function branchFor(ifsc: string): { bank: string; address: string } | null {
  const hit = BRANCHES.find((b) => b.ifsc === ifsc);
  if (hit) return { bank: hit.bank, address: hit.branch };
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc) ? { bank: `BANK ${ifsc.slice(0, 4)}`, address: `BRANCH ${ifsc.slice(5)}` } : null;
}
