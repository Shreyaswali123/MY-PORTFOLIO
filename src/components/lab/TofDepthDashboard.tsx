import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Pause, Play, RotateCcw, Upload } from 'lucide-react';
import {
  analyzeTofRoi,
  generateSyntheticTofFrame,
  type TofFramePayload,
  type TofRoiBox,
} from '../../utils/phase2Engines';

function depthToColor(mm: number): string {
  if (mm <= 0) {
    return '#1E293B'; // Invalid / saturated zone
  }
  const norm = Math.max(0, Math.min(1, (mm - 350) / 2200));
  if (norm < 0.35) {
    const t = norm / 0.35;
    const r = Math.round(245 - t * 245);
    const g = Math.round(158 + t * 51);
    const b = Math.round(11 + t * 244);
    return `rgb(${r}, ${g}, ${b})`;
  }
  const t = (norm - 0.35) / 0.65;
  const r = Math.round(0 + t * 24);
  const g = Math.round(209 - t * 165);
  const b = Math.round(255 - t * 150);
  return `rgb(${r}, ${g}, ${b})`;
}

export function TofDepthDashboard() {
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [customFrame, setCustomFrame] = useState<TofFramePayload | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [roiCenter, setRoiCenter] = useState<{ x: number; y: number }>({ x: 7, y: 7 });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!playing || customFrame) {
      return;
    }
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % 40);
    }, 180);
    return () => window.clearInterval(timer);
  }, [playing, customFrame]);

  const activeFrame = useMemo(
    () => customFrame ?? generateSyntheticTofFrame(frameIndex),
    [customFrame, frameIndex]
  );

  const roiBox = useMemo<TofRoiBox>(() => {
    const x0 = Math.max(0, roiCenter.x - 1);
    const x1 = Math.min(activeFrame.width - 1, roiCenter.x + 2);
    const y0 = Math.max(0, roiCenter.y - 1);
    const y1 = Math.min(activeFrame.height - 1, roiCenter.y + 2);
    return { x0, y0, x1, y1 };
  }, [roiCenter, activeFrame.width, activeFrame.height]);

  const stats = useMemo(
    () => analyzeTofRoi(activeFrame, roiBox),
    [activeFrame, roiBox]
  );

  const handleJsonUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Record<string, unknown>;
        const width = typeof parsed.width === 'number' ? parsed.width : typeof parsed.cols === 'number' ? parsed.cols : null;
        const height = typeof parsed.height === 'number' ? parsed.height : typeof parsed.rows === 'number' ? parsed.rows : null;
        const rawArr = Array.isArray(parsed.depthsMm)
          ? parsed.depthsMm
          : Array.isArray(parsed.distancesMm)
            ? parsed.distancesMm
            : null;

        if (width && height && rawArr && rawArr.length === width * height) {
          setCustomFrame({
            frameIndex: typeof parsed.frameIndex === 'number' ? parsed.frameIndex : 0,
            width,
            height,
            depthsMm: rawArr.map((n: unknown) => Number(n) || 0),
            sourceLabel:
              typeof parsed.sourceLabel === 'string'
                ? parsed.sourceLabel
                : `Uploaded ToF JSON (${file.name})`,
          });
          setPlaying(false);
        } else {
          setUploadError('Invalid JSON: expected { width, height, depthsMm: number[] }.');
        }
      } catch {
        setUploadError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Time-of-Flight (ToF) Multi-Zone Depth Matrix Dashboard
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            16×16 multi-zone depth visualization inspired by modern VL53L9-class ToF arrays. Click any zone to move the 4×4 Region of Interest (ROI), inspect valid/invalid pixel counts, or load a JSON depth frame.
          </p>
        </div>

        <span className="font-mono text-xs text-status-dev">
          {customFrame ? customFrame.sourceLabel : 'Synthetic Demo Mode'}
        </span>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[10px] text-text-secondary">Center Zone</div>
          <div className="mt-1 font-display text-base font-semibold text-accent-primary tabular-nums">
            {stats.centerDistanceMm !== null ? `${stats.centerDistanceMm} mm` : 'Invalid'}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[10px] text-text-secondary">ROI Mean</div>
          <div className="mt-1 font-display text-base font-semibold text-text-primary tabular-nums">
            {stats.roiMeanMm !== null ? `${stats.roiMeanMm} mm` : 'N/A'}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[10px] text-text-secondary">Frame Min / Max</div>
          <div className="mt-1 font-display text-base font-semibold text-status-ok tabular-nums">
            {stats.minMm !== null && stats.maxMm !== null ? `${stats.minMm}–${stats.maxMm}` : 'N/A'}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[10px] text-text-secondary">Valid Zones</div>
          <div className="mt-1 font-display text-base font-semibold text-text-primary tabular-nums">
            {stats.validPixelCount} / {stats.totalPixels}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[10px] text-text-secondary">Invalid / Dropout</div>
          <div className="mt-1 font-display text-base font-semibold text-status-dev tabular-nums">
            {stats.invalidPixelCount}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 16x16 Heatmap Matrix */}
        <div
          data-instrument-dark="true"
          className="rounded-xl border border-[#263544] bg-[#080D14] p-4 lg:col-span-7"
        >
          <div className="flex items-center justify-between font-mono text-[11px] text-[#94A3B8]">
            <span>{activeFrame.width}×{activeFrame.height} DEPTH MATRIX (mm) · CLICK TO MOVE ROI</span>
            <span className="text-[#00D1FF] tabular-nums">Frame #{activeFrame.frameIndex}</span>
          </div>

          <div
            className="mx-auto mt-3 grid aspect-square max-w-[360px] gap-[2px]"
            style={{
              gridTemplateColumns: `repeat(${activeFrame.width}, minmax(0, 1fr))`,
            }}
          >
            {activeFrame.depthsMm.map((mm, idx) => {
              const y = Math.floor(idx / activeFrame.width);
              const x = idx % activeFrame.width;
              const inRoi =
                x >= roiBox.x0 &&
                x <= roiBox.x1 &&
                y >= roiBox.y0 &&
                y <= roiBox.y1;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setRoiCenter({ x, y })}
                  title={`Zone (${x},${y}): ${mm > 0 ? `${mm} mm` : 'Invalid dropout'}`}
                  aria-label={`ToF Zone x ${x} y ${y}, ${mm > 0 ? `${mm} millimeters` : 'invalid'}`}
                  className={`rounded-[2px] transition-transform cursor-pointer ${
                    inRoi ? 'ring-1 ring-[#F8FAFC]' : ''
                  }`}
                  style={{ backgroundColor: depthToColor(mm) }}
                />
              );
            })}
          </div>

          {/* Color Scale Legend */}
          <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[10px] text-[#94A3B8]">
            <span>Near (~350 mm)</span>
            <div className="h-2 flex-1 rounded bg-gradient-to-r from-[#F59E0B] via-[#00D1FF] to-[#182C69]" />
            <span>Far (~2500 mm) · Dark = Invalid</span>
          </div>
        </div>

        {/* Controls & JSON Capture Loader */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-4 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(customFrame)}
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent-primary px-3 text-xs font-semibold text-[#061018] disabled:opacity-45 cursor-pointer"
              >
                {playing ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause Stream</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Play Synthetic Stream</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setCustomFrame(null);
                  setPlaying(false);
                  setFrameIndex(0);
                  setRoiCenter({ x: 7, y: 7 });
                  setUploadError(null);
                }}
                aria-label="Reset ToF dashboard"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border-subtle bg-bg-primary px-3 text-text-primary hover:border-accent-primary/50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div>
              <div className="flex justify-between font-mono text-xs">
                <label htmlFor="tof-frame" className="text-text-primary">
                  Step Synthetic Target Frame
                </label>
                <span className="text-accent-primary tabular-nums">{frameIndex} / 39</span>
              </div>
              <input
                id="tof-frame"
                type="range"
                min={0}
                max={39}
                value={frameIndex}
                disabled={Boolean(customFrame)}
                onChange={(e) => setFrameIndex(Number(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div className="rounded-lg border border-border-subtle bg-bg-primary p-3 text-xs">
              <div className="font-mono text-[11px] text-accent-primary">
                Real Sensor Capture Interface (JSON)
              </div>
              <p className="mt-1 text-text-secondary">
                Ready for real VL53L9 / multi-zone ToF captures. Upload JSON formatted as{' '}
                <code className="font-mono text-[10px] text-text-primary">
                  {`{"width":16,"height":16,"depthsMm":[...]}`}
                </code>
                .
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleJsonUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-surface-card px-3 font-mono text-[11px] text-text-primary hover:border-accent-primary/50 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                <span>Load ToF JSON Frame</span>
              </button>
              {uploadError && (
                <p className="mt-1.5 font-mono text-[11px] text-rose-400">{uploadError}</p>
              )}
            </div>
          </div>

          <div className="font-mono text-[11px] text-text-secondary">
            ROI Window: x [{roiBox.x0}..{roiBox.x1}], y [{roiBox.y0}..{roiBox.y1}]
          </div>
        </div>
      </div>
    </div>
  );
}

export default TofDepthDashboard;
