import type { FishSpecies } from '../data/fishSpecies';
import { getLunarDayInfo, type LunarDayInfo } from './lunar';

export type ReadinessLevel = 'optimal' | 'prepare' | 'wait';

export interface SpawningEvaluation {
  level: ReadinessLevel;
  statusLabel: string;
  headline: string;
  actionSummary: string;
  moonRating: 'Pas' | 'Mendekati' | 'Belum Pas';
  tempRating: 'Pas' | 'Agak Melenceng' | 'Tidak Aman';
  countdownNote: string;
}

export function evaluateSpawning(
  fish: FishSpecies,
  lunar: LunarDayInfo,
  waterTemp: number
): SpawningEvaluation {
  const isTempIdeal = waterTemp >= fish.tempIdealMin && waterTemp <= fish.tempIdealMax;
  const isTempAcceptable = waterTemp >= fish.tempMin && waterTemp <= fish.tempMax;

  const isMoonPreferred = fish.preferredPhases.includes(lunar.phaseKey);
  const isMoonPrepare = fish.preparePhases.includes(lunar.phaseKey);

  const tempRating: SpawningEvaluation['tempRating'] = isTempIdeal
    ? 'Pas'
    : isTempAcceptable
    ? 'Agak Melenceng'
    : 'Tidak Aman';

  const moonRating: SpawningEvaluation['moonRating'] = isMoonPreferred
    ? 'Pas'
    : isMoonPrepare
    ? 'Mendekati'
    : 'Belum Pas';

  const countdownNote =
    lunar.daysToFullMoon === 0
      ? 'Hari ini Bulan Purnama'
      : lunar.daysToFullMoon === 1
      ? 'Besok Bulan Purnama'
      : `${lunar.daysToFullMoon} hari lagi Purnama`;

  const newMoonNote =
    lunar.daysToNewMoon === 0
      ? 'Hari ini Bulan Baru'
      : `${lunar.daysToNewMoon} hari lagi Bulan Baru`;

  const tempStr = `${waterTemp.toFixed(1).replace('.', ',').replace(',0', '')} °C`;

  let level: ReadinessLevel = 'wait';
  let statusLabel = 'Tunggu Dulu';
  let headline = '';
  let actionSummary = '';

  if (!isTempAcceptable) {
    level = 'wait';
    statusLabel = 'Tunggu Dulu';
    headline =
      waterTemp < fish.tempMin
        ? `Air terlalu dingin (${tempStr}), tunda kawin dulu.`
        : `Air terlalu panas (${tempStr}), tunda kawin dulu.`;
    actionSummary = `Atur suhu ke ${fish.tempIdealMin}–${fish.tempIdealMax} °C sebelum memasukkan induk.`;
  } else if (isMoonPreferred && isTempIdeal) {
    level = 'optimal';
    statusLabel = 'Waktu Terbaik';
    const moonPrefix =
      lunar.phaseKey === 'full_moon'
        ? 'Hari ini bulan purnama'
        : lunar.daysToFullMoon <= 3
        ? `${lunar.daysToFullMoon} hari lagi bulan purnama`
        : lunar.phaseKey === 'new_moon'
        ? 'Hari ini bulan baru'
        : `${lunar.phaseName} lagi pas`;
    headline = `${moonPrefix}, suhu pas (${tempStr}). Ini waktu terbaik mijahin ${fish.name.replace('Ikan ', '')}!`;
    actionSummary = `Siapin kolamnya hari ini. Biasanya kawin pukul ${fish.spawningHours.split('(')[0].trim()}.`;
  } else if ((isMoonPreferred && isTempAcceptable) || (isMoonPrepare && isTempAcceptable)) {
    level = 'prepare';
    statusLabel = 'Siapin Kolam';
    const nearest =
      fish.id === 'gurame'
        ? `Bulan ${lunar.phaseName} sudah mendukung`
        : lunar.daysToFullMoon <= 5
        ? `${lunar.daysToFullMoon} hari lagi bulan purnama`
        : lunar.daysToNewMoon <= 4
        ? `${lunar.daysToNewMoon} hari lagi bulan baru`
        : `Menjelang waktu kawin`;
    headline = `${nearest}, mulai bersihin dan siapin kolamnya.`;
    actionSummary = `Suhu sekarang ${tempStr}. Bersihkan wadah dan pilih induk yang siap bertelur.`;
  } else {
    level = 'wait';
    statusLabel = 'Belum Waktunya';
    const waitTarget =
      fish.id === 'bandeng' && lunar.daysToNewMoon < lunar.daysToFullMoon
        ? newMoonNote.toLowerCase()
        : countdownNote.toLowerCase();
    headline = `Bulan belum pas untuk ${fish.name.replace('Ikan ', '')}, tunggu ${waitTarget}.`;
    actionSummary = `Beri pakan induk teratur dulu agar telurnya matang saat purnama.`;
  }

  return {
    level,
    statusLabel,
    headline,
    actionSummary,
    moonRating,
    tempRating,
    countdownNote,
  };
}

export interface CalendarCell {
  date: Date;
  inCurrentMonth: boolean;
  lunar: LunarDayInfo;
  evaluation: SpawningEvaluation;
}

export function buildMonthCalendar(
  year: number,
  monthIndex: number,
  fish: FishSpecies,
  waterTemp: number
): CalendarCell[] {
  const firstDayOfMonth = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const dayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;
  const startDate = new Date(year, monthIndex, 1 - dayOfWeek, 12, 0, 0, 0);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i, 12, 0, 0, 0);
    const lunar = getLunarDayInfo(d);
    const evaluation = evaluateSpawning(fish, lunar, waterTemp);
    cells.push({
      date: d,
      inCurrentMonth: d.getMonth() === monthIndex,
      lunar,
      evaluation,
    });
  }

  if (cells.slice(35).every((c) => !c.inCurrentMonth)) {
    return cells.slice(0, 35);
  }
  return cells;
}

export function findNextOptimalWindow(
  fish: FishSpecies,
  fromDate: Date,
  waterTemp: number
): { date: Date; daysAway: number; lunar: LunarDayInfo } | null {
  const idealTemp = Math.max(fish.tempIdealMin, Math.min(fish.tempIdealMax, waterTemp));
  for (let offset = 0; offset <= 30; offset++) {
    const candidate = new Date(
      fromDate.getFullYear(),
      fromDate.getMonth(),
      fromDate.getDate() + offset,
      12,
      0,
      0,
      0
    );
    const lunar = getLunarDayInfo(candidate);
    if (fish.preferredPhases.includes(lunar.phaseKey)) {
      const evalResult = evaluateSpawning(fish, lunar, idealTemp);
      if (evalResult.level === 'optimal') {
        return { date: candidate, daysAway: offset, lunar };
      }
    }
  }
  return null;
}
