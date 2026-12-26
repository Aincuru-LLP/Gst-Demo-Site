export const STATE_CODES: Record<string, string> = {
  'Jammu and Kashmir': '01', 'Himachal Pradesh': '02', Punjab: '03', Chandigarh: '04', Uttarakhand: '05', Haryana: '06', Delhi: '07',
  Rajasthan: '08', 'Uttar Pradesh': '09', Bihar: '10', Sikkim: '11', 'Arunachal Pradesh': '12', Nagaland: '13', Manipur: '14',
  Mizoram: '15', Tripura: '16', Meghalaya: '17', Assam: '18', 'West Bengal': '19', Jharkhand: '20', Odisha: '21', Chhattisgarh: '22',
  'Madhya Pradesh': '23', Gujarat: '24', 'Dadra and Nagar Haveli and Daman and Diu': '26', Maharashtra: '27', Karnataka: '29', Goa: '30',
  Lakshadweep: '31', Kerala: '32', 'Tamil Nadu': '33', Puducherry: '34', 'Andaman and Nicobar Islands': '35', Telangana: '36',
  'Andhra Pradesh': '37', Ladakh: '38',
};

export interface Place {
  pin: string; state: string; district: string; city: string; locality: string; road: string; premises: string; landmark: string;
  lat: number; lng: number;
  /** State jurisdiction units, first one is the suggestion. */
  units: string[];
  centre: [commissionerate: string, division: string, range: string];
}

const p = (pin: string, state: string, district: string, city: string, locality: string, road: string, landmark: string,
  lat: number, lng: number, units: string[], centre: Place['centre'], premises = ''): Place =>
  ({ pin, state, district, city, locality, road, landmark, lat, lng, units, centre, premises });

/** Sample addresses that the demo map knows. Jurisdictions are samples, not official data. */
export const PLACES: Place[] = [
  p('110005', 'Delhi', 'Central Delhi', 'New Delhi', 'Karol Bagh', 'Ranveer Singh Chadda Gali', 'Guru Govind Singh Marg Bus Stop', 28.6519, 77.1909, ['Ward 81', 'Ward 82', 'Ward 83'], ['DELHI NORTH', 'KAROL BAGH DIVISION', 'RANGE 11']),
  p('110040', 'Delhi', 'North Delhi', 'New Delhi', 'Narela', 'Lampur Road', 'Lampur Village Bus Stop', 28.8527, 77.0929, ['Ward 71', 'Ward 72'], ['DELHI NORTH', 'NARELA DIVISION', 'RANGE 151']),
  p('110092', 'Delhi', 'East Delhi', 'New Delhi', 'Laxmi Nagar', 'Vikas Marg', 'Laxmi Nagar Metro Station', 28.6304, 77.2773, ['Ward 88', 'Ward 89'], ['DELHI EAST', 'LAXMI NAGAR DIVISION', 'RANGE 31']),
  p('800013', 'Bihar', 'Patna', 'Patna', 'Patliputra Colony', 'Patliputra Kurji Road', 'India Post Patliputra', 25.6289, 85.1059, ['Patna Central 2', 'Patna Central 1'], ['PATNA I', 'PATNA CENTRAL DIVISION', 'S K PURI RANGE'], 'Manju Villa'),
  p('363040', 'Gujarat', 'Surendranagar', 'Surendranagar', 'Wadhwan', 'GIDC Phase 2 Road', 'CU Shah College of Law', 22.7167, 71.6704, ['Ghatak 80 (S-Nagar)', 'Ghatak 81 (S-Nagar)'], ['BHAVNAGAR', 'SURENDRANAGAR DIVISION', 'RANGE I']),
  p('380001', 'Gujarat', 'Ahmedabad', 'Ahmedabad', 'Bhadra', 'Relief Road', 'Bhadra Fort', 23.0258, 72.5873, ['Ghatak 1 (Ahmedabad)', 'Ghatak 2 (Ahmedabad)'], ['AHMEDABAD SOUTH', 'DIVISION I', 'RANGE I']),
  p('600001', 'Tamil Nadu', 'Chennai', 'Chennai', 'George Town', 'Rajaji Salai', 'Chennai Beach Station', 13.0921, 80.2885, ['HARBOUR', 'ESPLANADE', 'BROADWAY'], ['CHENNAI NORTH', 'PARRYS DIVISION', 'RANGE I']),
  p('600040', 'Tamil Nadu', 'Chennai', 'Chennai', 'Anna Nagar', '2nd Avenue', 'Anna Nagar Tower Park', 13.0850, 80.2101, ['ANNA NAGAR', 'AYANAVARAM'], ['CHENNAI NORTH', 'ANNA NAGAR DIVISION', 'RANGE II']),
  p('641001', 'Tamil Nadu', 'Coimbatore', 'Coimbatore', 'Town Hall', 'Oppanakara Street', 'Town Hall', 10.9925, 76.9614, ['OPPANAKARA STREET', 'PERUR'], ['COIMBATORE', 'COIMBATORE I DIVISION', 'RANGE I']),
  p('625001', 'Tamil Nadu', 'Madurai', 'Madurai', 'Meenakshi Amman Kovil', 'South Masi Street', 'Meenakshi Temple', 9.9195, 78.1193, ['CHITRAKARA STREET', 'WEST TOWER STREET'], ['MADURAI', 'MADURAI I DIVISION', 'RANGE I']),
  p('560001', 'Karnataka', 'Bengaluru Urban', 'Bengaluru', 'Shivaji Nagar', 'M G Road', 'Trinity Metro Station', 12.9757, 77.6011, ['LGSTO 015', 'LGSTO 016'], ['BENGALURU EAST', 'EAST DIVISION 1', 'RANGE AED1']),
  p('400001', 'Maharashtra', 'Mumbai City', 'Mumbai', 'Fort', 'Dadabhai Naoroji Road', 'Chhatrapati Shivaji Terminus', 18.9388, 72.8354, ['FORT_701', 'FORT_702'], ['MUMBAI SOUTH', 'DIVISION I', 'RANGE I']),
  p('500001', 'Telangana', 'Hyderabad', 'Hyderabad', 'Nampally', 'Abids Road', 'Hyderabad Railway Station', 17.3871, 78.4749, ['ABIDS', 'NAMPALLY'], ['HYDERABAD', 'ABIDS DIVISION', 'NAMPALLY RANGE']),
  p('530001', 'Andhra Pradesh', 'Visakhapatnam', 'Visakhapatnam', 'One Town', 'Main Road', 'Town Hall', 17.6970, 83.2978, ['CHINAWALTAIR', 'DABAGARDENS'], ['VISAKHAPATNAM', 'VISAKHAPATNAM CENTRAL', 'PORT RANGE']),
  p('700001', 'West Bengal', 'Kolkata', 'Kolkata', 'B B D Bagh', 'Netaji Subhas Road', 'Writers Building', 22.5726, 88.3497, ['LALBAZAR', 'NETAJI SUBHAS ROAD'], ['KOLKATA NORTH', 'B B D BAG I DIVISION', 'RANGE I']),
  p('743439', 'West Bengal', 'North 24 Parganas', 'Sahebkhali', '', 'Sahebkhali Main Road', 'Sahebkhali Nityananda High School', 22.34, 88.98, ['BASIRHAT', 'BARASAT'], ['KOLKATA NORTH', 'BARASAT DIVISION', 'BASIRHAT RANGE']),
  p('682001', 'Kerala', 'Ernakulam', 'Kochi', 'Fort Kochi', 'Princess Street', 'Vasco da Gama Square', 9.9658, 76.2421, ['MATTANCHERRY', 'ERNAKULAM'], ['KOCHI', 'KOCHI DIVISION', 'FORT KOCHI RANGE']),
  p('302001', 'Rajasthan', 'Jaipur', 'Jaipur', 'M I Road', 'Mirza Ismail Road', 'Panch Batti', 26.9157, 75.8069, ['Jaipur-I Ward 1', 'Jaipur-I Ward 2'], ['JAIPUR', 'DIVISION A', 'RANGE I']),
  p('751001', 'Odisha', 'Khordha', 'Bhubaneswar', 'Unit 3', 'Janpath', 'Ram Mandir', 20.2700, 85.8400, ['BHUBANESWAR I', 'BHUBANESWAR II'], ['BHUBANESWAR', 'BHUBANESWAR I DIVISION', 'RANGE I']),
  p('781001', 'Assam', 'Kamrup Metropolitan', 'Guwahati', 'Panbazar', 'M G Road', 'Fancy Bazar Ghat', 26.1860, 91.7440, ['GUWAHATI A', 'GUWAHATI B'], ['GUWAHATI', 'GUWAHATI I DIVISION', 'RANGE IA']),
  p('462001', 'Madhya Pradesh', 'Bhopal', 'Bhopal', 'Kotwali', 'Hamidia Road', 'Bhopal Junction', 23.2620, 77.4060, ['BHOPAL CIRCLE 1', 'BHOPAL CIRCLE 2'], ['BHOPAL', 'BHOPAL I DIVISION', 'RANGE I']),
  p('226001', 'Uttar Pradesh', 'Lucknow', 'Lucknow', 'Hazratganj', 'Mahatma Gandhi Marg', 'GPO Park', 26.8500, 80.9450, ['Lucknow Sector 1', 'Lucknow Sector 2'], ['LUCKNOW', 'LUCKNOW I DIVISION', 'RANGE I']),
  p('605001', 'Puducherry', 'Puducherry', 'Puducherry', 'White Town', 'Mission Street', 'Bharathi Park', 11.9340, 79.8330, ['PUDUCHERRY I', 'PUDUCHERRY II'], ['PUDUCHERRY', 'PUDUCHERRY I DIVISION', 'RANGE IA']),
];

const PIN_PREFIX: [RegExp, string[]][] = [
  [/^11/, ['Delhi']], [/^1[23]/, ['Haryana']], [/^14|^15/, ['Punjab']], [/^16/, ['Chandigarh', 'Punjab', 'Haryana']], [/^17/, ['Himachal Pradesh']],
  [/^194/, ['Ladakh']], [/^1[89]/, ['Jammu and Kashmir']], [/^2[4-6]/, ['Uttar Pradesh', 'Uttarakhand']], [/^2/, ['Uttar Pradesh']],
  [/^3[0-4]/, ['Rajasthan']], [/^396|^362/, ['Gujarat', 'Dadra and Nagar Haveli and Daman and Diu']], [/^3[6-9]/, ['Gujarat']], [/^403/, ['Goa']],
  [/^4[0-4]/, ['Maharashtra']], [/^4[5-8]/, ['Madhya Pradesh', 'Chhattisgarh']], [/^49/, ['Chhattisgarh']], [/^50/, ['Telangana']],
  [/^533/, ['Andhra Pradesh', 'Puducherry']], [/^5[1-3]/, ['Andhra Pradesh']], [/^5[4-9]/, ['Karnataka']], [/^60[579]/, ['Tamil Nadu', 'Puducherry']], [/^6[0-6]/, ['Tamil Nadu']],
  [/^673/, ['Kerala', 'Puducherry']], [/^682/, ['Kerala', 'Lakshadweep']], [/^6[7-9]/, ['Kerala']], [/^737/, ['Sikkim']], [/^744/, ['Andaman and Nicobar Islands']], [/^7[0-4]/, ['West Bengal']],
  [/^7[5-7]/, ['Odisha']], [/^78/, ['Assam']], [/^79[0-2]/, ['Arunachal Pradesh', 'Assam']], [/^79[34]/, ['Meghalaya']], [/^795/, ['Manipur']],
  [/^796/, ['Mizoram']], [/^79[78]/, ['Nagaland']], [/^799/, ['Tripura']], [/^8[1-3]/, ['Jharkhand', 'Bihar']], [/^8/, ['Bihar']],
];

/** States a PIN code can belong to. Empty when the PIN is not valid. */
export const pinStates = (pin: string): string[] =>
  /^[1-9]\d{5}$/.test(pin) ? PIN_PREFIX.find(([re]) => re.test(pin))?.[1] ?? [] : [];

export const placeByPin = (pin: string): Place | undefined => PLACES.find((x) => x.pin === pin);

export const placeText = (x: Place): string =>
  [x.premises, x.road, x.locality, x.city, x.district, x.state, `pin-${x.pin} (India)`].filter(Boolean).join(', ');

export const insideIndia = (lat: number, lng: number): boolean => lat >= 6 && lat <= 37.5 && lng >= 68 && lng <= 97.5;

export const nearestPlace = (lat: number, lng: number): Place =>
  PLACES.reduce((a, b) => ((b.lat - lat) ** 2 + (b.lng - lng) ** 2 < (a.lat - lat) ** 2 + (a.lng - lng) ** 2 ? b : a));

/** "22.48, 77.89", "22.34S,88.98W" or "-22.3, 88": latitude first unless directions say otherwise. */
export function parseCoordinates(text: string): { lat: number; lng: number } | null {
  const m = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*([NSEW])?\s*,\s*(-?\d+(?:\.\d+)?)\s*([NSEW])?$/i);
  if (!m) return null;
  const a = { n: Number(m[1]), d: m[2]?.toUpperCase() };
  const b = { n: Number(m[3]), d: m[4]?.toUpperCase() };
  const signed = ({ n, d }: typeof a) => (d ? Math.abs(n) * (d === 'S' || d === 'W' ? -1 : 1) : n);
  const swapped = a.d === 'E' || a.d === 'W';
  return swapped ? { lat: signed(b), lng: signed(a) } : { lat: signed(a), lng: signed(b) };
}

export interface Jurisdiction { units: string[]; centre: Record<string, Record<string, string[]>>; suggested?: Place['centre'] }

export function jurisdictions(pin: string, district: string): Jurisdiction {
  const known = placeByPin(pin);
  if (known) {
    const [c, d, r] = known.centre;
    return { units: known.units, centre: { [c]: { [d]: [r] } }, suggested: known.centre };
  }
  if (!/^[1-9]\d{5}$/.test(pin)) return { units: [], centre: {} };
  const name = (district || 'District').toUpperCase();
  return {
    units: [1, 2, 3].map((n) => `${name} WARD ${n}`),
    centre: { [`${name} COMMISSIONERATE`]: { [`${name} DIVISION I`]: ['RANGE I', 'RANGE II'], [`${name} DIVISION II`]: ['RANGE III', 'RANGE IV'] } },
  };
}
