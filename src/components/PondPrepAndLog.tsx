import React, { useEffect, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { FISH_SPECIES, type FishId, type FishSpecies } from '../data/fishSpecies';
import { formatIndonesianDate, parseDateKey, toDateKey } from '../utils/lunar';

export interface PondLogEntry {
  id: string;
  pondName: string;
  fishId: FishId;
  plannedDate: string;
  waterTemp: number;
  notes: string;
  status: 'planned' | 'done';
  createdAt: number;
}

interface PondPrepAndLogProps {
  fish: FishSpecies;
  selectedDate: Date;
  waterTemp: number;
  prefillNonce: number;
}

const LOGS_STORAGE_KEY = 'mijahku_pond_logs_v1';

export const PondPrepAndLog: React.FC<PondPrepAndLogProps> = ({
  fish,
  selectedDate,
  waterTemp,
  prefillNonce,
}) => {
  const [logs, setLogs] = useState<PondLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem(LOGS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PondLogEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [pondName, setPondName] = useState('Kolam 1');
  const [plannedDate, setPlannedDate] = useState(() => toDateKey(selectedDate));
  const [logFishId, setLogFishId] = useState<FishId>(fish.id);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  useEffect(() => {
    setPlannedDate(toDateKey(selectedDate));
    setLogFishId(fish.id);
  }, [selectedDate, fish.id, prefillNonce]);

  useEffect(() => {
    try {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
    } catch {
      // Ignore storage quota errors
    }
  }, [logs]);

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPond = pondName.trim();
    if (!trimmedPond) {
      setFormNotice('Tulis nama kolamnya dulu ya.');
      return;
    }

    const newEntry: PondLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      pondName: trimmedPond,
      fishId: logFishId,
      plannedDate,
      waterTemp,
      notes: '',
      status: 'planned',
      createdAt: Date.now(),
    };

    setLogs((prev) => [newEntry, ...prev]);
    setFormNotice('Jadwal sudah disimpan.');
    window.setTimeout(() => setFormNotice(null), 3000);
  };

  const toggleLogStatus = (id: string) => {
    setLogs((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'planned' ? 'done' : 'planned' }
          : item
      )
    );
  };

  const deleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="bg-white border border-stone-300 rounded-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-stone-900">
          Catat Jadwal Mijah
        </h2>
        <p className="text-base text-stone-600 mt-1">
          Biar tidak lupa kapan jadwal kolam mau dikawinkan.
        </p>
      </div>

      <form onSubmit={handleAddLog} className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-4">
          <label htmlFor="pond-name-input" className="block text-sm font-medium text-stone-800 mb-1.5">
            Nama Kolam
          </label>
          <input
            id="pond-name-input"
            type="text"
            value={pondName}
            onChange={(e) => setPondName(e.target.value)}
            placeholder="Contoh: Kolam 1"
            className="w-full h-12 px-3.5 text-base bg-[#FBF9F5] border border-stone-300 rounded-sm focus:outline-none focus:bg-white focus:border-[#0F4C5C]"
          />
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="log-fish-select" className="block text-sm font-medium text-stone-800 mb-1.5">
            Ikannya
          </label>
          <select
            id="log-fish-select"
            value={logFishId}
            onChange={(e) => setLogFishId(e.target.value as FishId)}
            className="w-full h-12 px-3 text-base bg-[#FBF9F5] border border-stone-300 rounded-sm focus:outline-none focus:bg-white focus:border-[#0F4C5C]"
          >
            {FISH_SPECIES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="planned-date-input" className="block text-sm font-medium text-stone-800 mb-1.5">
            Tanggal
          </label>
          <input
            id="planned-date-input"
            type="date"
            value={plannedDate}
            onChange={(e) => setPlannedDate(e.target.value)}
            className="w-full h-12 px-3 text-base font-mono tabular-nums bg-[#FBF9F5] border border-stone-300 rounded-sm focus:outline-none focus:bg-white focus:border-[#0F4C5C]"
          />
        </div>

        <div className="sm:col-span-2 flex items-end">
          <button
            type="submit"
            className="w-full h-12 inline-flex items-center justify-center gap-2 px-4 text-base font-medium text-white bg-[#0F4C5C] hover:bg-[#0B3B47] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            Simpan
          </button>
        </div>
      </form>

      {formNotice && (
        <p className="text-sm font-medium text-[#14532D]" role="status">
          {formNotice}
        </p>
      )}

      <div className="pt-4 border-t border-stone-200">
        {logs.length === 0 ? (
          <p className="text-base text-stone-500 py-4">
            Belum ada jadwal yang disimpan.
          </p>
        ) : (
          <div className="divide-y divide-stone-200">
            {logs.map((entry) => {
              const species = FISH_SPECIES.find((s) => s.id === entry.fishId);
              const dateObj = parseDateKey(entry.plannedDate);
              return (
                <div
                  key={entry.id}
                  className="py-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="text-base">
                    <span
                      className={`font-semibold ${
                        entry.status === 'done'
                          ? 'line-through text-stone-400'
                          : 'text-stone-900'
                      }`}
                    >
                      {entry.pondName}
                    </span>
                    <span className="text-stone-400 mx-2" aria-hidden="true">·</span>
                    <span className="text-stone-800">{species?.name ?? entry.fishId}</span>
                    <span className="text-stone-400 mx-2" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-stone-700">
                      {formatIndonesianDate(dateObj, { short: true })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleLogStatus(entry.id)}
                      className={`h-11 px-4 text-sm font-medium rounded-sm border inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                        entry.status === 'done'
                          ? 'bg-[#14532D]/10 border-[#14532D]/30 text-[#14532D]'
                          : 'bg-white border-stone-300 text-stone-800 hover:border-stone-500'
                      }`}
                    >
                      {entry.status === 'done' && <Check className="w-4 h-4" aria-hidden="true" />}
                      {entry.status === 'done' ? 'Sudah Mijah' : 'Tandai Selesai'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLog(entry.id)}
                      aria-label={`Hapus ${entry.pondName}`}
                      className="w-11 h-11 flex items-center justify-center text-stone-400 hover:text-rose-700 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
