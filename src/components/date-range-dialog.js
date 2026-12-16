"use client";

import { useMemo, useState } from "react";
import { tomorrowIsoDate } from "@/lib/availabilityDates";
import styles from "./date-range-dialog.module.css";

function weekdayLabels(locale) {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: "short" });
  // 2023-01-01 was a Sunday
  return Array.from({ length: 7 }, (_, i) =>
    formatter.format(new Date(2023, 0, 1 + i))
  );
}

function monthLabel(year, monthIndex, locale) {
  const label = new Date(year, monthIndex, 1).toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
}

function toLocalIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function buildMonthCells(year, monthIndex) {
  const first = new Date(year, monthIndex, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startPad; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, monthIndex, day));
  }
  return cells;
}

function shiftMonth(year, month, delta) {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

function CalendarMonth({
  year,
  monthIndex,
  minIso,
  checkIn,
  checkOut,
  onDayClick,
  locale,
  weekdays,
  unavailable,
  partial,
}) {
  const cells = buildMonthCells(year, monthIndex);
  return (
    <div className={styles.calendarMonth}>
      <h4>{monthLabel(year, monthIndex, locale)}</h4>
      <div className={styles.weekdays}>
        {weekdays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className={styles.calendarGrid}>
        {cells.map((date, index) => {
          if (!date) {
            return <span key={`e-${index}`} className={styles.emptyDay} />;
          }
          const iso = toLocalIso(date);
          const disabled = iso < minIso;
          const isStart = checkIn === iso;
          const isEnd = checkOut === iso;
          const inRange =
            checkIn && checkOut && iso > checkIn && iso < checkOut;
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              className={[
                styles.day,
                disabled ? styles.dayDisabled : "",
                inRange ? styles.dayInRange : "",
                isStart || isEnd ? styles.dayEdge : "",
                unavailable?.has(iso) ? styles.dayUnavailable : "",
                !unavailable?.has(iso) && partial?.has(iso)
                  ? styles.dayPartial
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onDayClick(iso)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DateRangeDialog({
  copy,
  locale,
  initialDate,
  checkIn,
  checkOut,
  onChange,
  onClose,
  minIsoProp,
  unavailableDates,
  partialDates,
  legend,
}) {
  const weekdays = useMemo(() => weekdayLabels(locale), [locale]);
  const unavailable = useMemo(
    () => (unavailableDates?.length ? new Set(unavailableDates) : null),
    [unavailableDates]
  );
  const partial = useMemo(
    () => (partialDates?.length ? new Set(partialDates) : null),
    [partialDates]
  );
  const minIso = minIsoProp || tomorrowIsoDate();
  const [draftIn, setDraftIn] = useState(checkIn || "");
  const [draftOut, setDraftOut] = useState(checkOut || "");
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const d = initialDate || new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const nextMonth = useMemo(
    () => shiftMonth(visibleMonth.year, visibleMonth.month, 1),
    [visibleMonth]
  );

  const handleDayClick = (iso) => {
    if (!draftIn || (draftIn && draftOut)) {
      setDraftIn(iso);
      setDraftOut("");
      return;
    }
    if (iso <= draftIn) {
      setDraftIn(iso);
      setDraftOut("");
      return;
    }
    setDraftOut(iso);
  };

  const confirm = () => {
    if (!draftIn || !draftOut) return;
    onChange({ checkIn: draftIn, checkOut: draftOut });
    onClose();
  };

  return (
    <div
      className={styles.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-label={copy.selectDates}
    >
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>{copy.selectDates}</h3>
          <button type="button" onClick={onClose}>
            {copy.close}
          </button>
        </div>
        <div className={styles.months}>
          <CalendarMonth
            year={visibleMonth.year}
            monthIndex={visibleMonth.month}
            minIso={minIso}
            checkIn={draftIn}
            checkOut={draftOut}
            onDayClick={handleDayClick}
            locale={locale}
            weekdays={weekdays}
            unavailable={unavailable}
            partial={partial}
          />
          <CalendarMonth
            year={nextMonth.year}
            monthIndex={nextMonth.month}
            minIso={minIso}
            checkIn={draftIn}
            checkOut={draftOut}
            onDayClick={handleDayClick}
            locale={locale}
            weekdays={weekdays}
            unavailable={unavailable}
            partial={partial}
          />
        </div>
        {legend ? (
          <ul className={styles.legend}>
            {legend.partial ? (
              <li>
                <span
                  className={`${styles.legendSwatch} ${styles.legendPartial}`}
                />
                {legend.partial}
              </li>
            ) : null}
            {legend.full ? (
              <li>
                <span
                  className={`${styles.legendSwatch} ${styles.legendFull}`}
                />
                {legend.full}
              </li>
            ) : null}
          </ul>
        ) : null}
        <div className={styles.modalFooter}>
          <button
            type="button"
            onClick={() =>
              setVisibleMonth((prev) => shiftMonth(prev.year, prev.month, -1))
            }
          >
            {copy.previousMonth}
          </button>
          <button
            type="button"
            className={styles.confirmDates}
            disabled={!draftIn || !draftOut}
            onClick={confirm}
          >
            {copy.confirmDates}
          </button>
          <button
            type="button"
            onClick={() =>
              setVisibleMonth((prev) => shiftMonth(prev.year, prev.month, 1))
            }
          >
            {copy.nextMonth}
          </button>
        </div>
      </div>
    </div>
  );
}
