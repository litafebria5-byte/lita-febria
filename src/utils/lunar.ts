export type MoonPhaseKey =
  | 'new_moon'
  | 'waxing_crescent'
  | 'first_quarter'
  | 'waxing_gibbous'
  | 'full_moon'
  | 'waning_gibbous'
  | 'last_quarter'
  | 'waning_crescent';

export type TideType = 'pasang_purnama' | 'pasang_perbani' | 'transisi';

export interface LunarDayInfo {
  date: Date;
  ageDays: number; // 0 .. 29.53059
  cycleProgress: number; // 0 .. 1
  illumination: number; // 0 .. 100
  phaseKey: MoonPhaseKey;
  phaseName: string;
  traditionalName: string;
  tideType: TideType;
  tideLabel: string;
  daysToFullMoon: number;
  daysToNewMoon: number;
}

const SYNODIC_MONTH = 29.53058867;
// Reference New Moon: Jan 6, 2000 18:14 UTC
const EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

function normalizeDateNoon(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
}

export function getLunarAge(date: Date): number {
  const noon = normalizeDateNoon(date);
  const diffDays = (noon.getTime() - EPOCH_MS) / 86400000;
  const mod = diffDays % SYNODIC_MONTH;
  return mod < 0 ? mod + SYNODIC_MONTH : mod;
}

export function getMoonPhaseKey(ageDays: number): MoonPhaseKey {
  const ratio = ageDays / SYNODIC_MONTH;
  if (ratio < 0.035 || ratio >= 0.965) return 'new_moon';
  if (ratio < 0.215) return 'waxing_crescent';
  if (ratio < 0.285) return 'first_quarter';
  if (ratio < 0.465) return 'waxing_gibbous';
  if (ratio < 0.535) return 'full_moon';
  if (ratio < 0.715) return 'waning_gibbous';
  if (ratio < 0.785) return 'last_quarter';
  return 'waning_crescent';
}

const PHASE_LABELS: Record<MoonPhaseKey, { name: string; traditional: string }> = {
  new_moon: { name: 'Bulan Baru', traditional: 'Bulan Mati (Tilem)' },
  waxing_crescent: { name: 'Sabit Awal', traditional: 'Bulan Muda' },
  first_quarter: { name: 'Perbani Awal', traditional: 'Kuartal Pertama' },
  waxing_gibbous: { name: 'Cembung Awal', traditional: 'Menuju Purnama' },
  full_moon: { name: 'Bulan Purnama', traditional: 'Purnama Raya' },
  waning_gibbous: { name: 'Cembung Akhir', traditional: 'Selepas Purnama' },
  last_quarter: { name: 'Perbani Akhir', traditional: 'Kuartal Akhir' },
  waning_crescent: { name: 'Sabit Akhir', traditional: 'Bulan Tua' },
};

export function getLunarDayInfo(date: Date): LunarDayInfo {
  const noon = normalizeDateNoon(date);
  const ageDays = getLunarAge(noon);
  const cycleProgress = ageDays / SYNODIC_MONTH;
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * cycleProgress)) / 2) * 100);
  const phaseKey = getMoonPhaseKey(ageDays);
  const labels = PHASE_LABELS[phaseKey];

  const halfCycle = SYNODIC_MONTH / 2;
  const rawToFull = halfCycle - ageDays;
  const daysToFullMoon = Math.round(rawToFull >= -0.5 ? Math.max(0, rawToFull) : rawToFull + SYNODIC_MONTH);
  const rawToNew = SYNODIC_MONTH - ageDays;
  const daysToNewMoon = ageDays < 0.6 ? 0 : Math.round(rawToNew);

  // Spring tides occur around New Moon and Full Moon (+/- 2.2 days)
  const distToNewOrFull = Math.min(ageDays, SYNODIC_MONTH - ageDays, Math.abs(ageDays - halfCycle));
  const distToQuarter = Math.min(
    Math.abs(ageDays - SYNODIC_MONTH * 0.25),
    Math.abs(ageDays - SYNODIC_MONTH * 0.75)
  );

  let tideType: TideType = 'transisi';
  let tideLabel = 'Pasang Sedang';
  if (distToNewOrFull <= 2.3) {
    tideType = 'pasang_purnama';
    tideLabel = 'Pasang Besar (Spring Tide)';
  } else if (distToQuarter <= 2.2) {
    tideType = 'pasang_perbani';
    tideLabel = 'Pasang Perbani (Neap Tide)';
  }

  return {
    date: noon,
    ageDays,
    cycleProgress,
    illumination,
    phaseKey,
    phaseName: labels.name,
    traditionalName: labels.traditional,
    tideType,
    tideLabel,
    daysToFullMoon,
    daysToNewMoon,
  };
}

export function formatIndonesianDate(date: Date, options?: { short?: boolean }): string {
  return date.toLocaleDateString('id-ID', {
    weekday: options?.short ? undefined : 'long',
    day: 'numeric',
    month: options?.short ? 'short' : 'long',
    year: 'numeric',
  });
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}
