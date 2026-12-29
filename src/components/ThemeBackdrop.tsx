import { useEffect, useRef, useState } from 'react';
import type { CarColorId, ThemeId, WeatherCondition } from '../types';

interface ThemeBackdropProps {
  theme: ThemeId;
  weatherCondition: WeatherCondition;
  showCar?: boolean;
  carColor?: CarColorId;
}

/**
 * Lightweight, GPU-friendly static backdrop for Android 13 AI Box WebView.
 * Uses pure multi-stop CSS radial gradients (zero blur filters, zero infinite animations)
 * plus an optional one-shot static canvas drawing frame 12 of the Yaris Cross sprite sheet.
 */
export function ThemeBackdrop({
  theme,
  weatherCondition,
  showCar = true,
  carColor = 'white',
}: ThemeBackdropProps) {
  const isRain = weatherCondition === 'rain' || weatherCondition === 'storm';
  const isHaze = weatherCondition === 'haze';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [carLoaded, setCarLoaded] = useState(false);

  const background =
    theme === 'sky'
      ? isRain
        ? 'radial-gradient(ellipse 68% 58% at 14% 8%, rgba(96, 165, 250, 0.20) 0%, transparent 70%), radial-gradient(ellipse 58% 52% at 88% 92%, rgba(56, 118, 178, 0.14) 0%, transparent 72%), radial-gradient(ellipse 90% 70% at 15% 10%, #152640 0%, #0a111c 52%, #070b12 100%)'
        : 'radial-gradient(ellipse 68% 58% at 14% 8%, rgba(140, 188, 232, 0.18) 0%, transparent 70%), radial-gradient(ellipse 58% 52% at 88% 92%, rgba(56, 118, 178, 0.13) 0%, transparent 72%), radial-gradient(ellipse 90% 70% at 15% 10%, #152640 0%, #0a111c 52%, #070b12 100%)'
      : theme === 'mint'
        ? 'radial-gradient(ellipse 68% 58% at 16% 10%, rgba(130, 200, 173, 0.18) 0%, transparent 70%), radial-gradient(ellipse 58% 52% at 88% 92%, rgba(58, 130, 108, 0.13) 0%, transparent 72%), radial-gradient(ellipse 90% 70% at 18% 12%, #173029 0%, #0b1613 54%, #070e0c 100%)'
        : isHaze
          ? 'radial-gradient(ellipse 68% 58% at 14% 8%, rgba(217, 150, 92, 0.20) 0%, transparent 70%), radial-gradient(ellipse 58% 52% at 88% 92%, rgba(148, 116, 74, 0.12) 0%, transparent 72%), radial-gradient(ellipse 90% 70% at 14% 8%, #211b15 0%, #0f0d0b 52%, #090807 100%)'
          : 'radial-gradient(ellipse 68% 58% at 14% 8%, rgba(217, 185, 123, 0.16) 0%, transparent 70%), radial-gradient(ellipse 58% 52% at 88% 92%, rgba(148, 116, 74, 0.11) 0%, transparent 72%), radial-gradient(ellipse 90% 70% at 14% 8%, #211b15 0%, #0f0d0b 52%, #090807 100%)';

  const lineColor =
    theme === 'sky'
      ? 'rgba(140, 188, 232, 0.11)'
      : theme === 'mint'
        ? 'rgba(130, 200, 173, 0.11)'
        : 'rgba(217, 185, 123, 0.10)';

  useEffect(() => {
    if (!showCar) {
      setCarLoaded(false);
      return;
    }

    let cancelled = false;
    setCarLoaded(false);

    const img = new Image();
    img.src = `/cars/cross-${carColor}.webp`;
    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const cellW = img.naturalWidth / 4;
      const cellH = img.naturalHeight / 4;
      canvas.width = cellW;
      canvas.height = cellH;
      ctx.clearRect(0, 0, cellW, cellH);
      ctx.drawImage(img, 0, cellH * 3, cellW, cellH, 0, 0, cellW, cellH);
      setCarLoaded(true);
    };
    img.onerror = () => {
      if (!cancelled) setCarLoaded(false);
    };

    return () => {
      cancelled = true;
    };
  }, [showCar, carColor]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ background }}
    >
      {/* Subtle static architectural horizon arcs */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-80"
      >
        <path
          d="M -120 710 Q 520 560 1560 720"
          fill="none"
          stroke={lineColor}
          strokeWidth="1"
        />
        <path
          d="M -120 760 Q 580 610 1560 765"
          fill="none"
          stroke={lineColor}
          strokeWidth="0.7"
          opacity="0.55"
        />
      </svg>

      {/* Static 3D Toyota Yaris Cross studio silhouette (one-shot canvas, zero animation loop) */}
      {showCar && (
        <div
          className={`absolute bottom-[-4%] left-[4%] flex w-[520px] max-w-[60vw] flex-col items-center transition-opacity duration-500 sm:bottom-[-2%] sm:left-[6%] lg:left-[18%] lg:w-[600px] ${
            carLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <canvas
            ref={canvasRef}
            className="relative h-auto w-full object-contain opacity-[0.30] brightness-[0.92]"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 76% 74% at 50% 52%, #000 54%, transparent 100%)',
              maskImage:
                'radial-gradient(ellipse 76% 74% at 50% 52%, #000 54%, transparent 100%)',
            }}
          />
        </div>
      )}
    </div>
  );
}
