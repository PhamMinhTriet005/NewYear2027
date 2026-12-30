import { NEW_YEAR_2027_UTC_MS } from './calendar.ts';

export type MeridianStatus = 'in-2027' | 'crossing' | 'awaiting';

export interface MeridianZone {
  readonly id: string;
  /** Offset from UTC in minutes (e.g. +840 for UTC+14:00, -720 for UTC-12:00). */
  readonly offsetMinutes: number;
  readonly offsetLabel: string;
  readonly city: string;
  readonly region: string;
  readonly greeting: string;
  readonly languageLabel: string;
  /** Geographic coordinates for plotting on the equirectangular world projection. */
  readonly lon: number;
  readonly lat: number;
  readonly featured: boolean;
}

export interface MeridianWaveEntry {
  readonly zone: MeridianZone;
  readonly midnightUtcMs: number;
  readonly status: MeridianStatus;
}

export interface MidnightWaveState {
  readonly utcMs: number;
  readonly elapsedHours: number;
  readonly totalHours: number;
  readonly progressRatio: number;
  readonly arrivedCount: number;
  readonly totalOffsets: number;
  readonly activeZone: MeridianZone | null;
  readonly nextZone: MeridianZone | null;
  readonly msUntilNext: number;
  /** Continuous geographic longitude (-180..+180) where civil midnight currently stands. */
  readonly midnightLongitudeDeg: number;
  readonly entries: readonly MeridianWaveEntry[];
}

/** UTC timestamp when UTC+14:00 (Kiritimati) crosses into 2027: Dec 31, 2026 10:00 UTC. */
export const WAVE_START_UTC_MS = NEW_YEAR_2027_UTC_MS - 14 * 3_600_000;
/** UTC timestamp when UTC-12:00 (Baker Island) crosses into 2027: Jan 1, 2027 12:00 UTC. */
export const WAVE_END_UTC_MS = NEW_YEAR_2027_UTC_MS + 12 * 3_600_000;
export const WAVE_DURATION_HOURS = 26;

/**
 * All 38 distinct standard/civil UTC offsets observed on December 31 / January 1,
 * ordered strictly westward from UTC+14:00 to UTC-12:00.
 */
export const MERIDIAN_ZONES: readonly MeridianZone[] = [
  {
    id: 'utc+1400',
    offsetMinutes: 840,
    offsetLabel: 'UTC+14:00',
    city: 'Kiritimati',
    region: 'Line Islands, Kiribati',
    greeting: 'Mauri O — Happy New Year',
    languageLabel: 'Gilbertese · English',
    lon: -157.4,
    lat: 1.9,
    featured: true,
  },
  {
    id: 'utc+1345',
    offsetMinutes: 825,
    offsetLabel: 'UTC+13:45',
    city: 'Waitangi',
    region: 'Chatham Islands, New Zealand',
    greeting: 'Kia Ora — Happy New Year',
    languageLabel: 'Maori · English',
    lon: -176.5,
    lat: -43.9,
    featured: false,
  },
  {
    id: 'utc+1300',
    offsetMinutes: 780,
    offsetLabel: 'UTC+13:00',
    city: 'Auckland & Apia',
    region: 'New Zealand · Samoa · Tonga',
    greeting: 'Manawatia te Tau Hou',
    languageLabel: 'Te Reo Maori',
    lon: 174.8,
    lat: -36.8,
    featured: true,
  },
  {
    id: 'utc+1200',
    offsetMinutes: 720,
    offsetLabel: 'UTC+12:00',
    city: 'Suva & Tarawa',
    region: 'Fiji · Kamchatka · Marshall Islands',
    greeting: 'Bula Vinaka — Happy New Year',
    languageLabel: 'Fijian · English',
    lon: 178.4,
    lat: -18.1,
    featured: false,
  },
  {
    id: 'utc+1100',
    offsetMinutes: 660,
    offsetLabel: 'UTC+11:00',
    city: 'Sydney & Melbourne',
    region: 'Eastern Australia · New Caledonia',
    greeting: 'Happy New Year',
    languageLabel: 'English · French',
    lon: 151.2,
    lat: -33.9,
    featured: true,
  },
  {
    id: 'utc+1030',
    offsetMinutes: 630,
    offsetLabel: 'UTC+10:30',
    city: 'Adelaide',
    region: 'South Australia',
    greeting: 'Happy New Year',
    languageLabel: 'English',
    lon: 138.6,
    lat: -34.9,
    featured: false,
  },
  {
    id: 'utc+1000',
    offsetMinutes: 600,
    offsetLabel: 'UTC+10:00',
    city: 'Brisbane & Vladivostok',
    region: 'Queensland · Guam · Far East',
    greeting: 'Hafa Adai — Happy New Year',
    languageLabel: 'Chamorro · English',
    lon: 153.0,
    lat: -27.5,
    featured: false,
  },
  {
    id: 'utc+0930',
    offsetMinutes: 570,
    offsetLabel: 'UTC+09:30',
    city: 'Darwin',
    region: 'Northern Territory, Australia',
    greeting: 'Happy New Year',
    languageLabel: 'English',
    lon: 130.8,
    lat: -12.5,
    featured: false,
  },
  {
    id: 'utc+0900',
    offsetMinutes: 540,
    offsetLabel: 'UTC+09:00',
    city: 'Tokyo & Seoul',
    region: 'Japan · South Korea · Palau',
    greeting: 'Akemashite Omedeto · Saehae Bok Mani',
    languageLabel: 'Japanese · Korean',
    lon: 139.7,
    lat: 35.7,
    featured: true,
  },
  {
    id: 'utc+0845',
    offsetMinutes: 525,
    offsetLabel: 'UTC+08:45',
    city: 'Eucla',
    region: 'Nullarbor Plain, Australia',
    greeting: 'Happy New Year',
    languageLabel: 'English',
    lon: 128.9,
    lat: -31.7,
    featured: false,
  },
  {
    id: 'utc+0800',
    offsetMinutes: 480,
    offsetLabel: 'UTC+08:00',
    city: 'Singapore & Taipei',
    region: 'Singapore · Taiwan · China · Manila · Perth',
    greeting: 'Xin Nian Kuai Le · Manigong Bagong Taon',
    languageLabel: 'Mandarin · Tagalog · Malay',
    lon: 103.8,
    lat: 1.3,
    featured: true,
  },
  {
    id: 'utc+0700',
    offsetMinutes: 420,
    offsetLabel: 'UTC+07:00',
    city: 'Bangkok & Jakarta',
    region: 'Thailand · Indonesia · Vietnam · Cambodia',
    greeting: 'Sawasdee Pee Mai · Selamat Tahun Baru',
    languageLabel: 'Thai · Indonesian · Vietnamese',
    lon: 100.5,
    lat: 13.8,
    featured: true,
  },
  {
    id: 'utc+0630',
    offsetMinutes: 390,
    offsetLabel: 'UTC+06:30',
    city: 'Yangon',
    region: 'Myanmar · Cocos Islands',
    greeting: 'Hnit Thit Ku Mingalaba',
    languageLabel: 'Burmese',
    lon: 96.2,
    lat: 16.8,
    featured: false,
  },
  {
    id: 'utc+0600',
    offsetMinutes: 360,
    offsetLabel: 'UTC+06:00',
    city: 'Dhaka & Almaty',
    region: 'Bangladesh · Bhutan · Central Asia',
    greeting: 'Shubho Noboborsho · Zhana Zhyl',
    languageLabel: 'Bengali · Kazakh',
    lon: 90.4,
    lat: 23.8,
    featured: false,
  },
  {
    id: 'utc+0545',
    offsetMinutes: 345,
    offsetLabel: 'UTC+05:45',
    city: 'Kathmandu',
    region: 'Nepal',
    greeting: 'Naya Barsha Ko Shubhakamana',
    languageLabel: 'Nepali',
    lon: 85.3,
    lat: 27.7,
    featured: true,
  },
  {
    id: 'utc+0530',
    offsetMinutes: 330,
    offsetLabel: 'UTC+05:30',
    city: 'Mumbai & Colombo',
    region: 'India · Sri Lanka',
    greeting: 'Naya Saal Mubarak · Subha Aluth Avuruddak',
    languageLabel: 'Hindi · Sinhala · Tamil',
    lon: 72.9,
    lat: 19.1,
    featured: true,
  },
  {
    id: 'utc+0500',
    offsetMinutes: 300,
    offsetLabel: 'UTC+05:00',
    city: 'Karachi & Tashkent',
    region: 'Pakistan · Uzbekistan · Maldives',
    greeting: 'Naya Saal Mubarak · Yangi Yil',
    languageLabel: 'Urdu · Uzbek',
    lon: 67.0,
    lat: 24.9,
    featured: false,
  },
  {
    id: 'utc+0430',
    offsetMinutes: 270,
    offsetLabel: 'UTC+04:30',
    city: 'Kabul',
    region: 'Afghanistan',
    greeting: 'Sal-e No Mobarak',
    languageLabel: 'Dari · Pashto',
    lon: 69.2,
    lat: 34.5,
    featured: false,
  },
  {
    id: 'utc+0400',
    offsetMinutes: 240,
    offsetLabel: 'UTC+04:00',
    city: 'Dubai & Baku',
    region: 'UAE · Oman · Azerbaijan · Georgia · Mauritius',
    greeting: "Sana Sa'ida · Yeni Iliniz Mubarek",
    languageLabel: 'Arabic · Azerbaijani',
    lon: 55.3,
    lat: 25.2,
    featured: true,
  },
  {
    id: 'utc+0330',
    offsetMinutes: 210,
    offsetLabel: 'UTC+03:30',
    city: 'Tehran',
    region: 'Iran',
    greeting: 'Sal-e No Mobarak',
    languageLabel: 'Persian',
    lon: 51.4,
    lat: 35.7,
    featured: false,
  },
  {
    id: 'utc+0300',
    offsetMinutes: 180,
    offsetLabel: 'UTC+03:00',
    city: 'Nairobi & Istanbul',
    region: 'East Africa · Turkey · Arabia · Moscow',
    greeting: 'Heri ya Mwaka Mpya · Mutlu Yillar',
    languageLabel: 'Swahili · Turkish · Russian',
    lon: 36.8,
    lat: -1.3,
    featured: true,
  },
  {
    id: 'utc+0200',
    offsetMinutes: 120,
    offsetLabel: 'UTC+02:00',
    city: 'Cairo & Johannesburg',
    region: 'Egypt · Greece · South Africa · Finland',
    greeting: 'Kala Christougenna · Gelukkige Nuwejaar',
    languageLabel: 'Arabic · Greek · Finnish',
    lon: 31.2,
    lat: 30.0,
    featured: true,
  },
  {
    id: 'utc+0100',
    offsetMinutes: 60,
    offsetLabel: 'UTC+01:00',
    city: 'Paris, Berlin & Lagos',
    region: 'Central Europe · West Africa',
    greeting: 'Bonne Annee · Frohes Neues Jahr · Felice Anno Nuovo',
    languageLabel: 'French · German · Italian',
    lon: 2.35,
    lat: 48.9,
    featured: true,
  },
  {
    id: 'utc+0000',
    offsetMinutes: 0,
    offsetLabel: 'UTC+00:00',
    city: 'London & Accra',
    region: 'Prime Meridian · UK · Portugal · Ghana · Iceland',
    greeting: 'Happy New Year · Feliz Ano Novo · Afe Hyia Pa',
    languageLabel: 'English · Portuguese · Twi',
    lon: -0.1,
    lat: 51.5,
    featured: true,
  },
  {
    id: 'utc-0100',
    offsetMinutes: -60,
    offsetLabel: 'UTC-01:00',
    city: 'Praia & Ponta Delgada',
    region: 'Cabo Verde · Azores',
    greeting: 'Bom Ano Novo',
    languageLabel: 'Portuguese',
    lon: -23.5,
    lat: 14.9,
    featured: false,
  },
  {
    id: 'utc-0200',
    offsetMinutes: -120,
    offsetLabel: 'UTC-02:00',
    city: 'Fernando de Noronha',
    region: 'South Atlantic Islands',
    greeting: 'Feliz Ano Novo',
    languageLabel: 'Portuguese',
    lon: -32.4,
    lat: -3.9,
    featured: false,
  },
  {
    id: 'utc-0300',
    offsetMinutes: -180,
    offsetLabel: 'UTC-03:00',
    city: 'Rio & Buenos Aires',
    region: 'Brazil · Argentina · Chile · Uruguay',
    greeting: 'Feliz Ano Novo · Feliz Ano Nuevo',
    languageLabel: 'Portuguese · Spanish',
    lon: -43.2,
    lat: -22.9,
    featured: true,
  },
  {
    id: 'utc-0330',
    offsetMinutes: -210,
    offsetLabel: 'UTC-03:30',
    city: "St. John's",
    region: 'Newfoundland, Canada',
    greeting: 'Happy New Year',
    languageLabel: 'English',
    lon: -52.7,
    lat: 47.6,
    featured: false,
  },
  {
    id: 'utc-0400',
    offsetMinutes: -240,
    offsetLabel: 'UTC-04:00',
    city: 'Halifax & San Juan',
    region: 'Atlantic Canada · Caribbean · Bolivia',
    greeting: 'Feliz Ano Nuevo · Bonne Annee',
    languageLabel: 'Spanish · English · French',
    lon: -66.1,
    lat: 18.5,
    featured: false,
  },
  {
    id: 'utc-0500',
    offsetMinutes: -300,
    offsetLabel: 'UTC-05:00',
    city: 'New York & Lima',
    region: 'US East · Toronto · Colombia · Peru',
    greeting: 'Happy New Year · Feliz Ano Nuevo',
    languageLabel: 'English · Spanish',
    lon: -74.0,
    lat: 40.7,
    featured: true,
  },
  {
    id: 'utc-0600',
    offsetMinutes: -360,
    offsetLabel: 'UTC-06:00',
    city: 'Mexico City & Chicago',
    region: 'Central North America · Central America',
    greeting: 'Feliz Ano Nuevo · Happy New Year',
    languageLabel: 'Spanish · English',
    lon: -99.1,
    lat: 19.4,
    featured: true,
  },
  {
    id: 'utc-0700',
    offsetMinutes: -420,
    offsetLabel: 'UTC-07:00',
    city: 'Denver & Calgary',
    region: 'Mountain North America',
    greeting: 'Happy New Year',
    languageLabel: 'English',
    lon: -105.0,
    lat: 39.7,
    featured: false,
  },
  {
    id: 'utc-0800',
    offsetMinutes: -480,
    offsetLabel: 'UTC-08:00',
    city: 'Los Angeles & Vancouver',
    region: 'Pacific Coast · Baja California',
    greeting: 'Happy New Year · Feliz Ano Nuevo',
    languageLabel: 'English · Spanish',
    lon: -118.2,
    lat: 34.1,
    featured: true,
  },
  {
    id: 'utc-0900',
    offsetMinutes: -540,
    offsetLabel: 'UTC-09:00',
    city: 'Anchorage',
    region: 'Alaska · Gambier Islands',
    greeting: 'Happy New Year · Ia Orana',
    languageLabel: 'English · Tahitian',
    lon: -149.9,
    lat: 61.2,
    featured: false,
  },
  {
    id: 'utc-0930',
    offsetMinutes: -570,
    offsetLabel: 'UTC-09:30',
    city: 'Taiohae',
    region: 'Marquesas Islands, French Polynesia',
    greeting: 'Kaoha Nui — Bonne Annee',
    languageLabel: 'Marquesan · French',
    lon: -140.1,
    lat: -8.9,
    featured: false,
  },
  {
    id: 'utc-1000',
    offsetMinutes: -600,
    offsetLabel: 'UTC-10:00',
    city: 'Honolulu & Papeete',
    region: 'Hawaii · Tahiti · Cook Islands',
    greeting: "Hau'oli Makahiki Hou · Ia Orana",
    languageLabel: 'Hawaiian · Tahitian',
    lon: -157.8,
    lat: 21.3,
    featured: true,
  },
  {
    id: 'utc-1100',
    offsetMinutes: -660,
    offsetLabel: 'UTC-11:00',
    city: 'Pago Pago & Alofi',
    region: 'American Samoa · Niue',
    greeting: 'Manuia le Tausaga Fou',
    languageLabel: 'Samoan · Niuean',
    lon: -170.7,
    lat: -14.3,
    featured: false,
  },
  {
    id: 'utc-1200',
    offsetMinutes: -720,
    offsetLabel: 'UTC-12:00',
    city: 'Baker & Howland',
    region: 'Central Pacific · Final Meridian of Earth',
    greeting: 'Every Meridian Now Stands in 2027',
    languageLabel: 'Planetary Completion',
    lon: -176.5,
    lat: 0.2,
    featured: true,
  },
];

export function getZoneMidnightUtcMs(zone: MeridianZone): number {
  return NEW_YEAR_2027_UTC_MS - zone.offsetMinutes * 60_000;
}

export function scrubberHoursToUtcMs(hoursFromStart: number): number {
  const clamped = Math.min(WAVE_DURATION_HOURS, Math.max(0, hoursFromStart));
  return WAVE_START_UTC_MS + Math.round(clamped * 3_600_000);
}

export function utcMsToScrubberHours(utcMs: number): number {
  const raw = (utcMs - WAVE_START_UTC_MS) / 3_600_000;
  return Math.min(WAVE_DURATION_HOURS, Math.max(0, raw));
}

export function computeMidnightWaveState(utcMs: number): MidnightWaveState {
  const elapsedHours = Math.min(
    WAVE_DURATION_HOURS,
    Math.max(0, (utcMs - WAVE_START_UTC_MS) / 3_600_000),
  );
  const progressRatio = elapsedHours / WAVE_DURATION_HOURS;

  let arrivedCount = 0;
  let activeZone: MeridianZone | null = null;
  let nextZone: MeridianZone | null = null;
  let msUntilNext = 0;

  const entries: MeridianWaveEntry[] = MERIDIAN_ZONES.map((zone) => {
    const midnightUtcMs = getZoneMidnightUtcMs(zone);
    const sinceMidnight = utcMs - midnightUtcMs;
    let status: MeridianStatus = 'awaiting';
    if (sinceMidnight >= 0) {
      arrivedCount += 1;
      status = sinceMidnight < 3_600_000 ? 'crossing' : 'in-2027';
      activeZone = zone;
    } else if (!nextZone) {
      nextZone = zone;
      msUntilNext = -sinceMidnight;
    }
    return { zone, midnightUtcMs, status };
  });

  // Continuous solar-style meridian longitude sweeping 15 degrees westward per UTC hour.
  const hoursFromUtcMidnight = (utcMs - NEW_YEAR_2027_UTC_MS) / 3_600_000;
  let midnightLongitudeDeg = -(hoursFromUtcMidnight * 15);
  while (midnightLongitudeDeg > 180) {
    midnightLongitudeDeg -= 360;
  }
  while (midnightLongitudeDeg < -180) {
    midnightLongitudeDeg += 360;
  }

  return {
    utcMs,
    elapsedHours,
    totalHours: WAVE_DURATION_HOURS,
    progressRatio,
    arrivedCount,
    totalOffsets: MERIDIAN_ZONES.length,
    activeZone,
    nextZone,
    msUntilNext,
    midnightLongitudeDeg,
    entries,
  };
}
