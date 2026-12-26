const PATHS = {
  business: 'M3 8h18v11H3zM8 8V5h8v3M3 12h18M10 12v2h4v-2',
  person: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 3-8 8-8s8 3 8 8M9 13l3 4 3-4',
  signatory: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21c0-5 3-8 7-8M18 22a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 18l1.5 1.5L20 17',
  representative: 'M6 8a5 5 0 0 1 10 0M11 12a4 4 0 0 0 4-4H7a4 4 0 0 0 4 4zM3 21c0-5 3-7 7-7M18 22a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 18l1.5 1.5L20 17',
  pin: 'M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13zM12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  pins: 'M9 22s6-7 6-13A6 6 0 1 0 3 9c0 6 6 13 6 13zM9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 20s4-4 4-8a4 4 0 0 0-3-4',
  goods: 'M3 4h3l5 12M11 16l8-3M9 8l7-3 3 6-7 3zM12 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  bank: 'M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18',
  state: 'M3 5h18v14H3zM6 9h4v5H6zM13 9h5M13 12h5M13 15h5',
  card: 'M3 5h18v14H3zM8 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 16c0-2 1-3 3-3s3 1 3 3M14 10h4M14 14h4',
  tick: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  mail: 'M3 6h18v13H3zM3 7l9 7 9-7',
  phone: 'M5 3l4 1 1 5-3 2c1 3 3 5 6 6l2-3 5 1 1 4c-9 3-19-7-16-16z',
  mobile: 'M8 2h8v20H8zM11 19h2',
  upload: 'M7 18a5 5 0 0 1 0-10 6 6 0 0 1 11 1 4 4 0 0 1 0 9M12 20v-8M9 15l3-3 3 3',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  building: 'M5 3h14v18H5zM9 7h2M13 7h2M9 11h2M13 11h2M10 21v-5h4v5',
  truck: 'M2 6h12v10H2zM14 10h5l3 3v3h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  edit: 'M4 20l1-5L16 4l4 4L9 19z',
} as const;
export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="inline-block shrink-0">
      <path d={PATHS[name]} />
    </svg>
  );
}
