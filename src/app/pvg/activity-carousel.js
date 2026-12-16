"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/translations";
import { localizedOnly } from "@/lib/localized";
import carousel from "./activity-carousel.module.css";
import styles from "./pvg.module.css";

const DRAG_CLICK_THRESHOLD = 6;

function resolveActivityLabel(image, t, language) {
  if (image.labelKey) {
    const labeled = t(`pvg.activityLabels.${image.labelKey}`);
    if (labeled && !String(labeled).startsWith("pvg.")) return labeled;
  }

  const translated = image.translationKey
    ? t(`activitiesPage.${image.translationKey}.name`)
    : "";
  const fromTranslation =
    translated && !translated.startsWith("activitiesPage.") ? translated : "";
  const raw =
    fromTranslation ||
    localizedOnly(image, "title", language) ||
    image.title ||
    image.alt ||
    "Activity";
  const lower = String(raw).toLowerCase();

  // CMS titles like "Playa Negra @ Tennis" without a translation key
  if (
    (lower.includes("tennis") && lower.includes("negra")) ||
    (String(image.slug || "").includes("tennis") &&
      String(image.slug || "").includes("negra"))
  ) {
    const labeled = t("pvg.activityLabels.tennisNearPlayaNegra");
    if (labeled && !String(labeled).startsWith("pvg.")) return labeled;
  }

  return raw;
}

function resolveActivityDescription(image, t, language) {
  const translated = image.translationKey
    ? t(`activitiesPage.${image.translationKey}.description`)
    : "";
  const fromTranslation =
    translated && !String(translated).startsWith("activitiesPage.")
      ? translated
      : "";
  if (language !== "en" && fromTranslation) return fromTranslation;
  return (
    localizedOnly(image, "description", language) ||
    image.description ||
    fromTranslation ||
    ""
  );
}

function shortDescription(text, max = 220) {
  const clean = String(text || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "";
  const sentences = clean.match(/[^.!?。]+[.!?。]+/g) || [clean];
  let out = "";
  for (const sentence of sentences) {
    const next = `${out} ${sentence}`.trim();
    if (out && next.length > max) break;
    out = next;
    if (out.length >= max * 0.6) break;
  }
  if (out.length > max + 40) {
    out = `${out.slice(0, max).replace(/\s+\S*$/, "")}…`;
  }
  return out;
}

export default function ActivityCarousel({ galleryImages, activitiesTitle }) {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const modalOpenRef = useRef(false);
  const dragState = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    baseX: 0,
    moved: false,
    index: null,
  });
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const [marqueeDragging, setMarqueeDragging] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(null);
  modalOpenRef.current = activeImageIndex !== null;

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !galleryImages.length || paused) return;

    let frameId = 0;
    let lastTs = 0;
    const speedPxPerSec = 36;

    const wrapOffset = (value) => {
      const loopWidth = track.scrollWidth / 2;
      if (loopWidth <= 0) return value;
      let next = value;
      while (next <= -loopWidth) next += loopWidth;
      while (next > 0) next -= loopWidth;
      return next;
    };

    const tick = (ts) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      if (!dragState.current.active && !modalOpenRef.current) {
        offsetRef.current = wrapOffset(offsetRef.current - speedPxPerSec * dt);
        track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [galleryImages.length, paused]);

  const closeModal = useCallback(() => setActiveImageIndex(null), []);
  const stepModal = useCallback(
    (delta) => {
      if (galleryImages.length === 0) return;
      setActiveImageIndex((index) =>
        index === null
          ? index
          : (index + delta + galleryImages.length) % galleryImages.length
      );
    },
    [galleryImages.length]
  );

  useEffect(() => {
    if (activeImageIndex === null) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") closeModal();
      if (event.key === "ArrowRight") stepModal(1);
      if (event.key === "ArrowLeft") stepModal(-1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeImageIndex, closeModal, stepModal]);

  const onMarqueePointerDown = (event) => {
    if (event.button != null && event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    const item = event.target.closest?.("[data-gallery-index]");
    dragState.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      baseX: offsetRef.current,
      moved: false,
      index: item ? Number(item.dataset.galleryIndex) : null,
    };
    setMarqueeDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onMarqueePointerMove = (event) => {
    if (!dragState.current.active) return;
    if (
      dragState.current.pointerId != null &&
      event.pointerId !== dragState.current.pointerId
    ) {
      return;
    }
    const track = trackRef.current;
    if (!track) return;

    const dx = event.clientX - dragState.current.startX;
    if (Math.abs(dx) > DRAG_CLICK_THRESHOLD) dragState.current.moved = true;
    const nextX = dragState.current.baseX + dx;
    offsetRef.current = nextX;
    track.style.transform = `translate3d(${nextX}px, 0, 0)`;
  };

  const onMarqueePointerUp = (event) => {
    if (!dragState.current.active) return;
    if (
      dragState.current.pointerId != null &&
      event.pointerId !== dragState.current.pointerId
    ) {
      return;
    }

    const track = trackRef.current;
    const loopWidth = track ? track.scrollWidth / 2 : 0;
    if (loopWidth > 0) {
      let next = offsetRef.current;
      while (next <= -loopWidth) next += loopWidth;
      while (next > 0) next -= loopWidth;
      offsetRef.current = next;
      if (track) track.style.transform = `translate3d(${next}px, 0, 0)`;
    }

    const { moved, index } = dragState.current;
    const isTap = event.type === "pointerup" && !moved && index !== null;

    dragState.current.active = false;
    dragState.current.pointerId = null;
    setMarqueeDragging(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);

    if (isTap && galleryImages.length > 0) {
      setActiveImageIndex(index % galleryImages.length);
    }
  };

  const loopImages = [...galleryImages, ...galleryImages];

  const activeImage =
    activeImageIndex !== null ? galleryImages[activeImageIndex] : null;
  const activeImageLabel = activeImage
    ? resolveActivityLabel(activeImage, t, language)
    : "";
  const activeImageDescription = activeImage
    ? shortDescription(resolveActivityDescription(activeImage, t, language))
    : "";

  return (
    <>
      {galleryImages.length > 0 ? (
        <div className={carousel.galleryBlock}>
          <div className={styles.container}>
            <div className={carousel.galleryHeading}>
              <h3 className={styles.galleryTitle}>{activitiesTitle}</h3>
              <button
                type="button"
                aria-label={
                  paused ? "Play activity carousel" : "Pause activity carousel"
                }
                onClick={() => setPaused(!paused)}
              >
                {paused ? "▶" : "Ⅱ"}
              </button>
            </div>
          </div>
          <div
            className={`${carousel.marquee} ${
              marqueeDragging ? carousel.marqueeDragging : ""
            }`}
            role="group"
            aria-label={activitiesTitle}
            onFocus={(event) => {
              if (!event.target.matches(":focus-visible")) return;
              setPaused(true);
              const track = trackRef.current;
              const button = event.target;
              const left =
                button.offsetLeft -
                (event.currentTarget.clientWidth - button.offsetWidth) / 2;
              event.currentTarget.scrollLeft = 0;
              offsetRef.current = -Math.max(0, left);
              track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
            }}
            onPointerDown={onMarqueePointerDown}
            onPointerMove={onMarqueePointerMove}
            onPointerUp={onMarqueePointerUp}
            onPointerCancel={onMarqueePointerUp}
          >
            <div className={carousel.marqueeTrack} ref={trackRef}>
              {loopImages.map((image, index) => {
                const label = resolveActivityLabel(image, t, language);
                const isClone = index >= galleryImages.length;
                return (
                  <button
                    type="button"
                    key={`${image.src}-${index}`}
                    className={carousel.marqueeItem}
                    data-gallery-index={index}
                    tabIndex={isClone ? -1 : 0}
                    aria-hidden={isClone || undefined}
                    onClick={(event) => {
                      if (event.detail === 0) {
                        setActiveImageIndex(index % galleryImages.length);
                      }
                    }}
                  >
                    <Image
                      width={280}
                      height={180}
                      sizes="280px"
                      loading="lazy"
                      src={image.src}
                      alt=""
                      draggable={false}
                    />
                    <span className={carousel.marqueeCaption}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
      {activeImage ? (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onClick={closeModal}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label={activeImageLabel}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.modalClose}
              onClick={closeModal}
              aria-label={t("pvg.galleryClose")}
            >
              ×
            </button>
            <div className={styles.modalMedia}>
              <Image
                width={800}
                height={600}
                sizes="(max-width: 900px) 95vw, 850px"
                loading="lazy"
                src={activeImage.src}
                alt={activeImageLabel}
              />
              {galleryImages.length > 1 ? (
                <>
                  <button
                    type="button"
                    className={`${styles.modalNav} ${styles.modalPrev}`}
                    onClick={() => stepModal(-1)}
                    aria-label={t("gallery.previousImage")}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className={`${styles.modalNav} ${styles.modalNext}`}
                    onClick={() => stepModal(1)}
                    aria-label={t("gallery.nextImage")}
                  >
                    ›
                  </button>
                </>
              ) : null}
            </div>
            <div className={styles.modalBody}>
              <h3>{activeImageLabel}</h3>
              {activeImageDescription ? <p>{activeImageDescription}</p> : null}
              <span className={styles.modalCount}>
                {activeImageIndex + 1} / {galleryImages.length}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
