/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { FISH_SPECIES, getFishById, type FishId } from './data/fishSpecies';
import {
  formatIndonesianDate,
  formatMonthYear,
  getLunarDayInfo,
  isSameDay,
} from './utils/lunar';
import {
  buildMonthCalendar,
  evaluateSpawning,
  findNextOptimalWindow,
} from './utils/spawningEngine';
import { MoonPhaseVisual } from './components/MoonPhaseVisual';
import { PondPrepAndLog } from './components/PondPrepAndLog';

type ActiveTab = 'hari-ini' | 'kalender' | 'catatan';

const WEEKDAYS_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const HERO_IMAGE_PATH = '/src/assets/images/mijahku_lunar_pond_hero_1797487983383.jpg';
const CHECKLIST_STORAGE_KEY = 'mijahku_prep_checklist_v1';

export default function App() {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  }, []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('hari-ini');
  const [selectedFishId, setSelectedFishId] = useState<FishId>('lele');
  const [waterTemp, setWaterTemp] = useState<number>(27);
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());
  const [prefillNonce, setPrefillNonce] = useState<number>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedMap]);

  const selectedFish = useMemo(() => getFishById(selectedFishId), [selectedFishId]);
  const lunarInfo = useMemo(() => getLunarDayInfo(selectedDate), [selectedDate]);
  const evaluation = useMemo(
    () => evaluateSpawning(selectedFish, lunarInfo, waterTemp),
    [selectedFish, lunarInfo, waterTemp]
  );

  const calendarCells = useMemo(
    () => buildMonthCalendar(viewYear, viewMonth, selectedFish, waterTemp),
    [viewYear, viewMonth, selectedFish, waterTemp]
  );

  const nextOptimalWindow = useMemo(
    () => findNextOptimalWindow(selectedFish, today, waterTemp),
    [selectedFish, today, waterTemp]
  );

  const handleSelectFish = (id: FishId) => {
    setSelectedFishId(id);
    const fish = getFishById(id);
    if (waterTemp < fish.tempMin || waterTemp > fish.tempMax) {
      setWaterTemp(Math.round((fish.tempIdealMin + fish.tempIdealMax) / 2));
    }
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
  };

  const handleJumpToOptimal = () => {
    if (!nextOptimalWindow) return;
    handleSelectDate(nextOptimalWindow.date);
    if (waterTemp < selectedFish.tempIdealMin || waterTemp > selectedFish.tempIdealMax) {
      setWaterTemp(Math.round((selectedFish.tempIdealMin + selectedFish.tempIdealMax) / 2));
    }
    setActiveTab('hari-ini');
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleResetToday = () => {
    setSelectedDate(today);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  const handleOpenSchedule = () => {
    setPrefillNonce((n) => n + 1);
    setActiveTab('catatan');
  };

  const adjustTemp = (delta: number) => {
    setWaterTemp((prev) => {
      const next = Math.round((prev + delta) * 2) / 2;
      return Math.max(20, Math.min(34, next));
    });
  };

  const toggleCheck = (itemId: string) => {
    setCheckedMap((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const idealMidTemp = Math.round((selectedFish.tempIdealMin + selectedFish.tempIdealMax) / 2);

  const statusTone =
    evaluation.level === 'optimal'
      ? {
          bannerBg: 'bg-[#14532D]',
          heroTag: 'text-emerald-200',
          glyph: '★',
        }
      : evaluation.level === 'prepare'
      ? {
          bannerBg: 'bg-[#9A6B16]',
          heroTag: 'text-amber-100',
          glyph: '▲',
        }
      : {
          bannerBg: 'bg-stone-700',
          heroTag: 'text-stone-200',
          glyph: '■',
        };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      {/* Top Bar: Clean 3-zone header */}
      <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-300">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('hari-ini');
            }}
            className="font-almanac text-2xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            MijahKu
          </a>

          <nav
            aria-label="Menu utama"
            className="hidden sm:flex items-center gap-7 text-base font-medium text-stone-600"
          >
            <button
              type="button"
              onClick={() => setActiveTab('hari-ini')}
              className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'hari-ini'
                  ? 'text-[#1C1917] underline underline-offset-8 decoration-2 decoration-[#0F4C5C]'
                  : 'hover:text-[#1C1917]'
              }`}
            >
              Cek Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('kalender')}
              className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'kalender'
                  ? 'text-[#1C1917] underline underline-offset-8 decoration-2 decoration-[#0F4C5C]'
                  : 'hover:text-[#1C1917]'
              }`}
            >
              Kalender Bulan
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catatan')}
              className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'catatan'
                  ? 'text-[#1C1917] underline underline-offset-8 decoration-2 decoration-[#0F4C5C]'
                  : 'hover:text-[#1C1917]'
              }`}
            >
              Catatan Kolam
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleJumpToOptimal}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C5C] hover:bg-[#0B3B47] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cari Hari Pas
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Tab Switcher (only shown on narrow screens, big easy buttons) */}
      <div className="sm:hidden border-b border-stone-300 bg-white px-4 py-2 grid grid-cols-3 gap-2">
        {[
          { id: 'hari-ini' as const, label: 'Hari Ini' },
          { id: 'kalender' as const, label: 'Kalender' },
          { id: 'catatan' as const, label: 'Catatan' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`h-11 text-sm font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#0F4C5C] text-white'
                : 'bg-[#FBF9F5] text-stone-700 border border-stone-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <main className="flex-1 max-w-[1040px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'hari-ini' && (
          <div className="space-y-8">
            {/* Step 1 & Step 2: Super simple, large-touch-target inputs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: 2 Big Simple Inputs */}
              <div className="lg:col-span-5 space-y-6">
                {/* Step 1: Pick Fish */}
                <div className="bg-white border border-stone-300 rounded-sm p-5">
                  <h2 className="text-lg font-semibold text-stone-900 mb-3">
                    1. Pilih Jenis Ikan
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {FISH_SPECIES.map((species) => {
                      const active = species.id === selectedFishId;
                      const imgFailed = failedImages[species.id];
                      return (
                        <button
                          key={species.id}
                          type="button"
                          onClick={() => handleSelectFish(species.id)}
                          className={`p-2.5 text-left border rounded-sm transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0F4C5C] bg-[#0F4C5C]/10 ring-1 ring-[#0F4C5C]'
                              : 'border-stone-300 bg-[#FBF9F5] hover:border-stone-500'
                          }`}
                        >
                          <div className="aspect-[4/3] w-full bg-stone-200 rounded-xs overflow-hidden mb-2">
                            {!imgFailed ? (
                              <img
                                src={species.imagePath}
                                alt={species.name}
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(species.id)}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-stone-700">
                                {species.name}
                              </div>
                            )}
                          </div>
                          <div className="text-base font-semibold text-stone-900">
                            {species.name.replace('Ikan ', '')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Water Temperature (Simple -/+ and 3 Everyday Buttons) */}
                <div className="bg-white border border-stone-300 rounded-sm p-5 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-lg font-semibold text-stone-900">
                      2. Suhu Air Kolam
                    </h2>
                    <span className="text-sm text-stone-500 font-mono tabular-nums">
                      Pas: {selectedFish.tempIdealMin}–{selectedFish.tempIdealMax}°C
                    </span>
                  </div>

                  {/* Big Plus/Minus Stepper */}
                  <div className="flex items-center justify-between gap-3 bg-[#FBF9F5] border border-stone-300 rounded-sm p-2">
                    <button
                      type="button"
                      onClick={() => adjustTemp(-1)}
                      aria-label="Kurangi suhu 1 derajat"
                      className="w-12 h-12 rounded-sm border border-stone-300 bg-white hover:bg-stone-100 flex items-center justify-center text-stone-900 cursor-pointer shrink-0"
                    >
                      <Minus className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <div className="text-center">
                      <span className="text-3xl font-mono font-bold tabular-nums text-stone-900">
                        {waterTemp.toFixed(1).replace('.', ',').replace(',0', '')}
                      </span>
                      <span className="text-lg font-mono text-stone-600 ml-1">°C</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => adjustTemp(1)}
                      aria-label="Tambah suhu 1 derajat"
                      className="w-12 h-12 rounded-sm border border-stone-300 bg-white hover:bg-stone-100 flex items-center justify-center text-stone-900 cursor-pointer shrink-0"
                    >
                      <Plus className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* 3 Big Plain-Language Presets (If farmer doesn't have thermometer) */}
                  <div>
                    <p className="text-sm text-stone-600 mb-2">
                      Atau pilih kondisi air:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Dingin', temp: 24 },
                        { label: 'Hangat Pas', temp: idealMidTemp },
                        { label: 'Panas', temp: 32 },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setWaterTemp(opt.temp)}
                          className={`h-11 px-2 text-sm font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                            Math.round(waterTemp) === opt.temp
                              ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white'
                              : 'border-stone-300 bg-[#FBF9F5] text-stone-800 hover:border-stone-500'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Clear Verdict + Moon + 3 Simple Action Steps */}
              <div className="lg:col-span-7 space-y-6">
                {/* Main Verdict Card */}
                <div className="border border-stone-300 rounded-sm overflow-hidden bg-white">
                  <div className="relative bg-[#0B1922] text-white p-6 sm:p-8">
                    {!failedImages['hero'] && (
                      <img
                        src={HERO_IMAGE_PATH}
                        alt="Kolam ikan di malam hari"
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed('hero')}
                        className="absolute inset-0 w-full h-full object-cover opacity-45"
                      />
                    )}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#081218] via-[#0B1922]/80 to-[#0B1922]/55"
                      aria-hidden="true"
                    />

                    <div className="relative z-10 space-y-5">
                      {/* Date & Moon Row */}
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <MoonPhaseVisual
                            cycleProgress={lunarInfo.cycleProgress}
                            size={60}
                            className="shrink-0"
                          />
                          <div>
                            <div className="text-lg font-semibold text-white">
                              {lunarInfo.phaseName}
                            </div>
                            <div className="text-sm text-stone-300">
                              {formatIndonesianDate(selectedDate, { short: true })} · {evaluation.countdownNote}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`px-3.5 py-1.5 text-sm font-semibold rounded-sm text-white ${statusTone.bannerBg}`}
                        >
                          {statusTone.glyph} {evaluation.statusLabel}
                        </span>
                      </div>

                      {/* Big Clear Answer */}
                      <div>
                        <h1 className="font-almanac text-2xl sm:text-3xl font-bold leading-snug text-white [text-wrap:balance]">
                          {evaluation.headline}
                        </h1>
                        <p className="text-base text-stone-200 mt-2.5 leading-relaxed">
                          {evaluation.actionSummary}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Summary Strip (Only 2 big items) */}
                  <div className="grid grid-cols-2 divide-x divide-stone-200 border-t border-stone-300 bg-[#FBF9F5] text-sm sm:text-base">
                    <div className="p-4">
                      <span className="text-stone-500 block text-xs sm:text-sm">Jam Kawin</span>
                      <span className="font-semibold text-stone-900 mt-0.5 block">
                        {selectedFish.spawningHours.split('(')[0].trim()}
                      </span>
                    </div>
                    <div className="p-4">
                      <span className="text-stone-500 block text-xs sm:text-sm">Induknya</span>
                      <span className="font-semibold text-stone-900 mt-0.5 block">
                        {selectedFish.broodstockRatio.split('(')[0].trim()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simple 4-Step Prep Checklist for Selected Fish */}
                <div className="bg-white border border-stone-300 rounded-sm p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
                    <h2 className="text-lg font-semibold text-stone-900">
                      Yang Perlu Disiapin ({selectedFish.name.replace('Ikan ', '')})
                    </h2>
                    <button
                      type="button"
                      onClick={handleOpenSchedule}
                      className="text-sm font-semibold text-[#0F4C5C] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Simpan ke Catatan →
                    </button>
                  </div>

                  <div className="divide-y divide-stone-200 mt-1">
                    {selectedFish.prepChecklist.map((item) => {
                      const checked = Boolean(checkedMap[item.id]);
                      return (
                        <label
                          key={item.id}
                          className="flex items-center gap-3.5 py-3.5 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCheck(item.id)}
                            className="sr-only"
                          />
                          <span
                            className={`w-6 h-6 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#14532D] border-[#14532D] text-white'
                                : 'bg-white border-stone-400'
                            }`}
                            aria-hidden="true"
                          >
                            {checked && <Check className="w-4 h-4 stroke-[2.5]" />}
                          </span>
                          <span
                            className={`text-base ${
                              checked ? 'line-through text-stone-400' : 'text-stone-900'
                            }`}
                          >
                            {item.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Link to Calendar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F3F0EA] border border-stone-300 rounded-sm p-4">
                  <span className="text-base text-stone-800">
                    Mau lihat tanggal bagus di bulan ini?
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('kalender')}
                    className="h-11 px-4 text-sm font-semibold text-white bg-[#0F4C5C] hover:bg-[#0B3B47] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Buka Kalender Bulan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'kalender' && (
          <div className="space-y-6">
            {/* Simple Top Summary Strip */}
            <div className="bg-white border border-stone-300 rounded-sm p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <MoonPhaseVisual
                  cycleProgress={lunarInfo.cycleProgress}
                  size={48}
                  className="shrink-0"
                />
                <div>
                  <div className="text-base sm:text-lg font-semibold text-stone-900">
                    {formatIndonesianDate(selectedDate)} · {lunarInfo.phaseName}
                  </div>
                  <div className="text-sm sm:text-base text-stone-700 mt-0.5">
                    {evaluation.headline}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!isSameDay(selectedDate, today) && (
                  <button
                    type="button"
                    onClick={handleResetToday}
                    className="h-10 px-3.5 text-sm font-medium border border-stone-300 rounded-sm hover:bg-stone-100 cursor-pointer whitespace-nowrap"
                  >
                    Hari Ini
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('hari-ini')}
                  className="h-10 px-4 text-sm font-medium text-white bg-[#0F4C5C] hover:bg-[#0B3B47] rounded-sm cursor-pointer whitespace-nowrap"
                >
                  Lihat Detail
                </button>
              </div>
            </div>

            {/* Clean Wall Calendar */}
            <div className="bg-white border border-stone-300 rounded-sm overflow-hidden">
              <div className="px-5 py-4 bg-[#F3F0EA] border-b border-stone-300 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold text-stone-900 capitalize">
                    {formatMonthYear(viewYear, viewMonth)}
                  </h2>
                  <span className="text-sm text-stone-600">
                    ({selectedFish.name})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Bulan sebelumnya"
                    className="w-10 h-10 rounded-sm border border-stone-300 bg-white hover:bg-stone-50 flex items-center justify-center text-stone-800 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Bulan berikutnya"
                    className="w-10 h-10 rounded-sm border border-stone-300 bg-white hover:bg-stone-50 flex items-center justify-center text-stone-800 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Legend */}
              <div className="px-5 py-2.5 border-b border-stone-200 bg-[#FBF9F5] flex flex-wrap items-center gap-6 text-sm text-stone-700">
                <span className="inline-flex items-center gap-2 font-medium text-[#14532D]">
                  <span aria-hidden="true">★</span> Pas (Waktu Terbaik)
                </span>
                <span className="inline-flex items-center gap-2 font-medium text-[#9A6B16]">
                  <span aria-hidden="true">▲</span> Siapin Kolam
                </span>
                <span className="text-stone-500">
                  Ketuk tanggal untuk cek kondisinya
                </span>
              </div>

              {/* Weekdays */}
              <div className="grid grid-cols-7 border-b border-stone-300 bg-white">
                {WEEKDAYS_SHORT.map((day, idx) => (
                  <div
                    key={day}
                    className={`py-2.5 text-center text-sm font-semibold text-stone-700 ${
                      idx < 6 ? 'border-r border-stone-200' : ''
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Days */}
              <div className="grid grid-cols-7">
                {calendarCells.map((cell, idx) => {
                  const isSelected = isSameDay(cell.date, selectedDate);
                  const isTodayCell = isSameDay(cell.date, today);
                  const isOptimal = cell.evaluation.level === 'optimal';
                  const isPrepare = cell.evaluation.level === 'prepare';
                  const isLastCol = (idx + 1) % 7 === 0;
                  const isLastRow = idx >= calendarCells.length - 7;

                  let bgTone = 'bg-white hover:bg-[#FBF9F5]';
                  if (!cell.inCurrentMonth) {
                    bgTone = 'bg-stone-50 text-stone-400';
                  } else if (isOptimal) {
                    bgTone = 'bg-[#14532D]/10 hover:bg-[#14532D]/15';
                  } else if (isPrepare) {
                    bgTone = 'bg-[#B45309]/8 hover:bg-[#B45309]/14';
                  }

                  return (
                    <button
                      key={cell.date.toISOString()}
                      type="button"
                      onClick={() => handleSelectDate(cell.date)}
                      className={`min-h-[82px] sm:min-h-[96px] p-2 sm:p-3 text-left flex flex-col justify-between transition-colors cursor-pointer relative ${bgTone} ${
                        !isLastCol ? 'border-r border-stone-200' : ''
                      } ${!isLastRow ? 'border-b border-stone-200' : ''} ${
                        isSelected ? 'outline-2 -outline-offset-2 outline-[#0F4C5C] z-10' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1 w-full">
                        <span
                          className={`text-sm sm:text-base font-mono tabular-nums font-semibold ${
                            isTodayCell
                              ? 'text-[#0F4C5C] underline underline-offset-4'
                              : cell.inCurrentMonth
                              ? 'text-stone-900'
                              : 'text-stone-400'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>
                        <MoonPhaseVisual
                          cycleProgress={cell.lunar.cycleProgress}
                          size={18}
                          className="shrink-0"
                        />
                      </div>

                      <div className="mt-1">
                        {cell.lunar.phaseKey === 'full_moon' && (
                          <span className="block text-[11px] font-medium text-[#9A6B16] truncate">
                            Purnama
                          </span>
                        )}
                        {cell.inCurrentMonth && isOptimal && (
                          <span className="block text-xs font-semibold text-[#14532D] truncate">
                            ★ Pas
                          </span>
                        )}
                        {cell.inCurrentMonth && isPrepare && (
                          <span className="block text-xs font-medium text-[#9A6B16] truncate">
                            ▲ Siap
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'catatan' && (
          <PondPrepAndLog
            fish={selectedFish}
            selectedDate={selectedDate}
            waterTemp={waterTemp}
            prefillNonce={prefillNonce}
          />
        )}
      </main>
    </div>
  );
}
