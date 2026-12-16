"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useLanguage } from "@/contexts/LanguageContext";
import styles from "./date-range-picker.module.css";

const DateRangeDialog = dynamic(() => import("./date-range-dialog"), { ssr: false });

const COPY = {
  en: {
    selectDates: "Select dates",
    close: "Close",
    previousMonth: "Previous Month",
    nextMonth: "Next Month",
    confirmDates: "Confirm dates",
    checkIn: "Check in",
    checkOut: "Check out",
    selectDate: "Select date",
    clearRange: "Clear this range",
    to: "to",
  },
  es: {
    selectDates: "Seleccione las fechas",
    close: "Cerrar",
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    confirmDates: "Confirmar fechas",
    checkIn: "Llegada",
    checkOut: "Salida",
    selectDate: "Elegir fecha",
    clearRange: "Borrar este rango",
    to: "al",
  },
  de: {
    selectDates: "Daten auswählen",
    close: "Schließen",
    previousMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    confirmDates: "Daten bestätigen",
    checkIn: "Anreise",
    checkOut: "Abreise",
    selectDate: "Datum wählen",
    clearRange: "Zeitraum löschen",
    to: "bis",
  },
  nl: {
    selectDates: "Kies data",
    close: "Sluiten",
    previousMonth: "Vorige maand",
    nextMonth: "Volgende maand",
    confirmDates: "Data bevestigen",
    checkIn: "Aankomst",
    checkOut: "Vertrek",
    selectDate: "Kies datum",
    clearRange: "Periode wissen",
    to: "tot",
  },
  fr: {
    selectDates: "Choisir les dates",
    close: "Fermer",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    confirmDates: "Confirmer les dates",
    checkIn: "Arrivée",
    checkOut: "Départ",
    selectDate: "Choisir une date",
    clearRange: "Effacer cette période",
    to: "au",
  },
  ja: {
    selectDates: "日程を選択",
    close: "閉じる",
    previousMonth: "前の月",
    nextMonth: "次の月",
    confirmDates: "日程を確定",
    checkIn: "チェックイン",
    checkOut: "チェックアウト",
    selectDate: "日付を選択",
    clearRange: "この期間をクリア",
    to: "〜",
  },
  pt: {
    selectDates: "Selecione as datas",
    close: "Fechar",
    previousMonth: "Mês anterior",
    nextMonth: "Próximo mês",
    confirmDates: "Confirmar datas",
    checkIn: "Chegada",
    checkOut: "Saída",
    selectDate: "Escolher data",
    clearRange: "Limpar este período",
    to: "a",
  },
  ar: {
    selectDates: "اختر التواريخ",
    close: "إغلاق",
    previousMonth: "الشهر السابق",
    nextMonth: "الشهر التالي",
    confirmDates: "تأكيد التواريخ",
    checkIn: "الوصول",
    checkOut: "المغادرة",
    selectDate: "اختر التاريخ",
    clearRange: "مسح هذه الفترة",
    to: "إلى",
  },
};

const LOCALE_TAGS = {
  en: "en-US",
  es: "es-CR",
  de: "de-DE",
  nl: "nl-NL",
  fr: "fr-FR",
  ja: "ja-JP",
  pt: "pt-BR",
  ar: "ar",
};

function copyFor(language) {
  return COPY[language] || COPY.en;
}

function localeFor(language) {
  return LOCALE_TAGS[language] || LOCALE_TAGS.en;
}

function parseLocalIso(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatDisplayDate(iso, language = "en") {
  const date = parseLocalIso(iso);
  if (!date) return copyFor(language).selectDate;
  return date.toLocaleDateString(localeFor(language), {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRangeLabel(range, language = "en") {
  if (!range?.checkIn || !range?.checkOut) return "";
  return `${formatDisplayDate(range.checkIn, language)} ${copyFor(language).to} ${formatDisplayDate(range.checkOut, language)}`;
}

export default function DateRangePicker({
  label = "Date range",
  checkIn,
  checkOut,
  onChange,
  onClear,
  minIso: minIsoProp,
  error,
  unavailableDates,
  partialDates,
  legend,
}) {
  const { language } = useLanguage();
  const copy = copyFor(language);
  const locale = localeFor(language);
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.wrap}>
      <span className={styles.label}>{label}</span>
      <div className={styles.fields}>
        <button type="button" className={styles.dateBtn} onClick={() => setOpen(true)}>
          <span>{copy.checkIn}</span>
          <strong>{formatDisplayDate(checkIn, language)}</strong>
        </button>
        <button type="button" className={styles.dateBtn} onClick={() => setOpen(true)}>
          <span>{copy.checkOut}</span>
          <strong>{formatDisplayDate(checkOut, language)}</strong>
        </button>
      </div>
      {checkIn && checkOut && onClear ? (
        <button type="button" className={styles.clearBtn} onClick={onClear}>
          {copy.clearRange}
        </button>
      ) : null}
      {error ? <span className={styles.error}>{error}</span> : null}

      {open ? (
        <DateRangeDialog
          copy={copy}
          locale={locale}
          initialDate={parseLocalIso(checkIn)}
          checkIn={checkIn}
          checkOut={checkOut}
          onChange={onChange}
          onClose={() => setOpen(false)}
          minIsoProp={minIsoProp}
          unavailableDates={unavailableDates}
          partialDates={partialDates}
          legend={legend}
        />
      ) : null}
    </div>
  );
}
