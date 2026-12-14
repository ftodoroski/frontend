import React, { useEffect, useRef, useState } from 'react';
import '../stylesheets/animeflix_preroll.scss'
import RedSpinnerIcon from '../images/loaders/red_spinner.svg'
import '../stylesheets/red_spinner.scss'

const STAGE_DURATION_MS = 1650;   // 150ms delay + 1450ms glide + 50ms settle
const MIN_SPINNER_MS = 500;       // Brief animated loading circle duration
const FADE_OUT_MS = 350;          // Smooth dissolve into the video player

function drawWarpedLogo(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');

    octx.fillStyle = '#E50914';
    octx.font = "128px 'Bebas Neue', Impact, sans-serif";
    octx.textAlign = 'center';
    octx.textBaseline = 'alphabetic';
    if ('letterSpacing' in octx) {
        octx.letterSpacing = '4px';
    }
    octx.fillText('ANIMEFLIX', w / 2, 125);

    const src = octx.getImageData(0, 0, w, h).data;
    let minX = w, maxX = 0, minY = h, maxY = 0;

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (src[(y * w + x) * 4 + 3] > 0) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    minX = Math.max(0, minX - 2);
    maxX = Math.min(w - 1, maxX + 2);
    minY = Math.max(0, minY - 2);
    maxY = Math.min(h - 1, maxY + 2);

    const textW = maxX - minX;
    const textH = maxY - minY;
    if (textW <= 0 || textH <= 0) return;

    const centerX = minX + textW / 2;
    const halfW = textW / 2;
    const archLift = 18.5;
    const barrelStretch = 1.045;

    const outImg = ctx.createImageData(w, h);
    const dst = outImg.data;

    for (let dy = Math.floor(minY); dy <= Math.ceil(maxY); dy++) {
        for (let dx = Math.floor(minX - 6); dx <= Math.ceil(maxX + 6); dx++) {
            if (dx < 0 || dx >= w) continue;

            const warpedNorm = (dx - centerX) / halfW;
            let norm = warpedNorm * barrelStretch;
            norm = norm - (barrelStretch - 1) * (norm * norm * norm);
            const sx = centerX + norm * halfW;

            if (sx < minX || sx > maxX) continue;

            const lift = archLift * (1 - norm * norm);
            const destH = textH - lift;
            if (destH <= 0) continue;

            const sy = minY + ((dy - minY) / destH) * textH;
            if (sy < minY || sy > maxY) continue;

            const x0 = Math.floor(sx);
            const y0 = Math.floor(sy);
            const x1 = Math.min(w - 1, x0 + 1);
            const y1 = Math.min(h - 1, y0 + 1);
            const fx = sx - x0;
            const fy = sy - y0;

            const a00 = src[(y0 * w + x0) * 4 + 3];
            const a10 = src[(y0 * w + x1) * 4 + 3];
            const a01 = src[(y1 * w + x0) * 4 + 3];
            const a11 = src[(y1 * w + x1) * 4 + 3];

            const alpha =
                a00 * (1 - fx) * (1 - fy) +
                a10 * fx * (1 - fy) +
                a01 * (1 - fx) * fy +
                a11 * fx * fy;

            if (alpha > 0.5) {
                const idx = (dy * w + dx) * 4;
                dst[idx] = 229;
                dst[idx + 1] = 9;
                dst[idx + 2] = 20;
                dst[idx + 3] = Math.round(alpha);
            }
        }
    }

    ctx.putImageData(outImg, 0, 0);
}

const AnimeflixPreroll = ({ isReady, onComplete }) => {
    const canvasRef = useRef(null);
    // Phases: 'stage' -> 'spinner' -> 'fading' -> 'done'
    const [phase, setPhase] = useState('stage');
    const [minSpinnerElapsed, setMinSpinnerElapsed] = useState(false);

    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    // Render warped canvas logo on mount and once web fonts finish loading
    useEffect(() => {
        let isMounted = true;
        drawWarpedLogo(canvasRef.current);

        if (document.fonts?.ready) {
            document.fonts.ready.then(() => {
                if (isMounted) drawWarpedLogo(canvasRef.current);
            });
        }

        return () => {
            isMounted = false;
        };
    }, []);

    // Step 1: Transition from stage animation to brief loading circle
    useEffect(() => {
        const stageTimer = setTimeout(() => {
            setPhase('spinner');
        }, STAGE_DURATION_MS);

        return () => clearTimeout(stageTimer);
    }, []);

    // Step 2: Enforce minimum spinner display time once in 'spinner' phase
    useEffect(() => {
        if (phase !== 'spinner') return;

        const spinnerTimer = setTimeout(() => {
            setMinSpinnerElapsed(true);
        }, MIN_SPINNER_MS);

        return () => clearTimeout(spinnerTimer);
    }, [phase]);

    useEffect(() => {
        if (phase === 'spinner' && minSpinnerElapsed && isReady) {
            setPhase('fading');
        }
    }, [phase, minSpinnerElapsed, isReady]);

    // Step 4: Unmount and notify parent once the fade-out transition completes
    useEffect(() => {
        if (phase !== 'fading') return;

        const fadeTimer = setTimeout(() => {
            setPhase('done');
            onCompleteRef.current?.();
        }, FADE_OUT_MS);

        return () => clearTimeout(fadeTimer);
    }, [phase]);

    if (phase === 'done') return null;

    const isStageVisible = phase === 'stage';
    const isSpinnerVisible = phase === 'spinner' || phase === 'fading';

    return (
        <div
            className={`animeflix-preroll ${phase === 'fading' ? 'is-fading-out' : ''}`}
            aria-hidden="true"
        >
            <div className={`preroll-stage ${!isStageVisible ? 'is-stage-hidden' : ''}`}>
                <div className="logo-z-track">
                    <div className="logo-rig">
                        <canvas
                            ref={canvasRef}
                            className="preroll-logo-canvas"
                            width="600"
                            height="150"
                            aria-label="ANIMEFLIX"
                        />
                        <div className="stage-beam-shadow" />
                    </div>
                </div>

                <div className="floor-surface">
                    <div className="floor-top-light" />
                    <div className="floor-bottom-light" />
                    <div className="logo-cast-shadow" />
                </div>
            </div>

            {isSpinnerVisible && (
                <div className="preroll-spinner-container">
                    <img
                        src={RedSpinnerIcon}
                        alt="Loading"
                        className="red-spinner"
                    />
                </div>
            )}
        </div>
    );
};

export default AnimeflixPreroll;
