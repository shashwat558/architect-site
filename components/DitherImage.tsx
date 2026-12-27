'use client';

import { useEffect, useRef } from 'react';

function clamp(x: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, x));
}

function bayerThreshold(x: number, y: number): number {
    const bayer4 = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
    ];
    return bayer4[y % 4][x % 4] / 15;
}

/** "#FAF6F1" | "#abc" → [r, g, b]; invalid input falls back to white. */
function parseHex(hex: string): [number, number, number] {
    const raw = hex.trim().replace('#', '');
    const h =
        raw.length === 3
            ? [...raw].map((c) => c + c).join('')
            : raw.slice(0, 6).padEnd(6, '0');
    const n = Number.parseInt(h, 16);
    if (Number.isNaN(n)) return [255, 255, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function ditherImage(
    img: HTMLImageElement,
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    Q: number,
    grayscale: boolean,
    brightness: number,
    contrast: number,
    light: [number, number, number],
    dark: [number, number, number],
): void {
    ctx.clearRect(0, 0, outW, outH);
    ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, outW, outH);
    const srcData = ctx.getImageData(0, 0, outW, outH);
    const { data } = srcData;
    const q = clamp(Math.floor(Q), 1, 16);

    // Contrast curve applied around mid-gray before quantizing: pushes mids
    // out to the tone extremes so the dither reads as punchy 1-bit halftone
    // (dense dot fields + solid areas) instead of a flat gradient.
    const vContrast = (v: number) => clamp((v - 128) * contrast + 128, 0, 255);

    for (let y = 0; y < outH; y++) {
        for (let x = 0; x < outW; x++) {
            const idx = (y * outW + x) * 4;
            const r = data[idx],
                g = data[idx + 1],
                b = data[idx + 2];
            const threshold = bayerThreshold(x, y);

            if (grayscale) {
                const v = vContrast(
                    clamp(0.299 * r + 0.587 * g + 0.114 * b + brightness, 0, 255),
                );
                const step = clamp(Math.round((v / 255) * (q - 1) + threshold), 0, q - 1);
                // Ordered-dither level t (0 = dark endpoint, 1 = light endpoint)
                // lerped between the two ramp colors → duotone instead of B/W.
                const t = step / (q - 1);
                data[idx] = Math.round(dark[0] + (light[0] - dark[0]) * t);
                data[idx + 1] = Math.round(dark[1] + (light[1] - dark[1]) * t);
                data[idx + 2] = Math.round(dark[2] + (light[2] - dark[2]) * t);
            } else {
                const rgb = [r, g, b];
                for (let i = 0; i < 3; i++) {
                    const c = vContrast(clamp(rgb[i] + brightness, 0, 255));
                    data[idx + i] = clamp(
                        (Math.round((c / 255) * (q - 1) + threshold) / (q - 1)) * 255,
                        0,
                        255,
                    );
                }
            }
        }
    }
    ctx.putImageData(srcData, 0, 0);
}

export interface DitherImageProps {
    /** Image URL */
    src: string;
    /** Pixel block size 1–24 (default 1) */
    pixelation?: number;
    /** Brightness offset -128–128 (default 0) */
    brightness?: number;
    /** Contrast multiplier around mid-gray, 0.1–5 (default 1) */
    contrast?: number;
    /** Gray/color levels 2–16 (default 6) */
    quantization?: number;
    /** Processing resolution 16–2048 (default 500) */
    resolution?: number;
    /** Grayscale or color dither (default true) */
    grayscale?: boolean;
    /** Grayscale dither ramp: light tone (default "#FFFFFF") */
    light?: string;
    /** Grayscale dither ramp: dark tone (default "#000000") */
    dark?: string;
    /** CSS object-fit (default "cover") */
    objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
    /** Wrapper width (default "100%") */
    width?: string | number;
    /** Wrapper height (default "100%") */
    height?: string | number;
    className?: string;
    style?: React.CSSProperties;
}

export function DitherImage({
    src,
    pixelation = 1,
    brightness = 0,
    contrast = 1,
    quantization = 6,
    resolution = 500,
    grayscale = true,
    light = '#FFFFFF',
    dark = '#000000',
    objectFit = 'cover',
    width = '100%',
    height = '100%',
    className = '',
    style = {},
}: DitherImageProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const procRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        if (!src) return;
        if (!procRef.current) {
            procRef.current = document.createElement('canvas');
        }
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d', { willReadFrequently: true });
        if (!canvas || !ctx) return;

        const px = Math.max(1, Math.floor(pixelation));
        const Q = clamp(quantization, 2, 16);
        const R = clamp(resolution, 16, 2048);
        const C = clamp(contrast, 0.1, 5);

        const lightRGB = parseHex(light);
        const darkRGB = parseHex(dark);

        const imgEl = new Image();
        imgEl.crossOrigin = 'anonymous';
        imgEl.src = src;

        // CDN hiccups shouldn't leave a blank hero — retry the decode twice,
        // then settle for an empty canvas.
        let retries = 0;
        imgEl.onerror = () => {
            retries += 1;
            if (retries <= 2) {
                window.setTimeout(() => {
                    imgEl.src = '';
                    imgEl.src = src;
                }, 600 * retries);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        };

        imgEl.onload = () => {
            const { naturalWidth: iw, naturalHeight: ih } = imgEl;
            const scale = Math.max(iw, ih) > R ? R / Math.max(iw, ih) : 1;
            const procW = Math.round(iw * scale);
            const procH = Math.round(ih * scale);

            const proc = procRef.current;
            if (!proc) return;
            proc.width = procW;
            proc.height = procH;
            const procCtx = proc.getContext('2d', { willReadFrequently: true })!;
            if (!procCtx) return;
            procCtx.imageSmoothingEnabled = false;
            ditherImage(
                imgEl,
                procCtx,
                procW,
                procH,
                Q,
                grayscale,
                brightness,
                C,
                lightRGB,
                darkRGB,
            );

            canvas.width = procW * px;
            canvas.height = procH * px;
            ctx.imageSmoothingEnabled = false;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (proc) {
                ctx.drawImage(proc, 0, 0, procW, procH, 0, 0, procW * px, procH * px);
            }
        };

    }, [src, pixelation, brightness, quantization, resolution, grayscale, light, dark, contrast]);

    return (
        // position: relative so the absolutely-positioned canvas is contained.
        // The wrapper itself sizes from the parent — the canvas never contributes
        // to layout, so it can't cause overflow.
        <div className={className} style={{ position: 'relative', width, height, ...style }}>
            <canvas
                ref={canvasRef}
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit,
                    display: 'block',
                }}
                aria-label="Dithered image"
            />
        </div>
    );
}
