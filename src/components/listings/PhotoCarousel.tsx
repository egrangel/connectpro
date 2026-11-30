"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { canOptimizeImage } from "@/lib/images";

interface CarouselPhoto {
  id: string;
  storageKey: string;
  altText: string | null;
}

interface PhotoCarouselProps {
  photos: CarouselPhoto[];
  title: string;
}

const SWIPE_THRESHOLD = 50;

export function PhotoCarousel({ photos, title }: PhotoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    if (delta < 0) {
      setActiveIndex((i) => (i + 1) % photos.length);
    } else {
      setActiveIndex((i) => (i - 1 + photos.length) % photos.length);
    }
  }

  if (photos.length === 0) {
    return (
      <div
        aria-hidden
        className="grid aspect-[16/9] w-full place-items-center sm:aspect-[3/1] rounded-[calc(var(--radius)+10px)] bg-[linear-gradient(135deg,color-mix(in_srgb,var(--color-primary)_92%,black),color-mix(in_srgb,var(--color-accent)_82%,white))] text-7xl font-bold text-white/92 shadow-[var(--shadow-soft)]"
      >
        {title.charAt(0).toUpperCase()}
      </div>
    );
  }

  const active = photos[Math.min(activeIndex, photos.length - 1)];

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-[calc(var(--radius)+10px)] bg-[color-mix(in_srgb,var(--color-primary)_8%,white)] shadow-[var(--shadow-soft)]"
        onTouchStart={photos.length > 1 ? handleTouchStart : undefined}
        onTouchEnd={photos.length > 1 ? handleTouchEnd : undefined}
      >
        {/* 4:3 frame, the recommended upload ratio, so the photo fills it; any
            other ratio is contained (not cropped), since uploads often carry
            text (flyers, screenshots) that a cover crop would cut off. */}
        <Image
          src={active.storageKey}
          alt={active.altText ?? title}
          fill
          priority
          sizes="(min-width: 48rem) 42rem, 100vw"
          className="object-contain"
          unoptimized={!canOptimizeImage(active.storageKey)}
        />
      </div>
      {photos.length > 1 && (
        <p className="text-xs font-semibold text-[var(--color-muted)] tabular-nums" aria-live="polite">
          Foto {Math.min(activeIndex, photos.length - 1) + 1} de {photos.length}
        </p>
      )}
      {photos.length > 1 && (
        <div className="photo-strip flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Foto ${index + 1}`}
              aria-current={index === activeIndex}
              className={`shrink-0 overflow-hidden rounded-[var(--radius)] border-2 bg-white transition ${
                index === activeIndex
                  ? "border-[var(--color-primary)] shadow-sm"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={photo.storageKey}
                alt=""
                width={96}
                height={64}
                sizes="96px"
                className="h-16 w-24 object-cover"
                unoptimized={!canOptimizeImage(photo.storageKey)}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}