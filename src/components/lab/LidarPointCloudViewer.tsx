import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  createSyntheticLidarCloud,
  projectPoint3D,
} from '../../utils/engineeringSim';

export function LidarPointCloudViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cloud = useMemo(() => createSyntheticLidarCloud(), []);

  const [yaw, setYaw] = useState(0.55);
  const [pitch, setPitch] = useState(0.42);
  const [zoom, setZoom] = useState(1.1);
  const [pointSizeScale, setPointSizeScale] = useState(1.0);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.5 | 1 | 2>(1);
  const [step, setStep] = useState(32);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(true);
  const [showLidar, setShowLidar] = useState(true);
  const [showImuTrajectory, setShowImuTrajectory] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [colorMode, setColorMode] = useState<'height' | 'distance'>('height');

  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Automatically pause playback when scrolled offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Playback loop (cleanly paused when offscreen or stopped)
  useEffect(() => {
    if (!playing || !inView) {
      return;
    }
    const intervalMs = Math.round(120 / playbackSpeed);
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % cloud.trajectorySteps);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, inView, playbackSpeed, cloud.trajectorySteps]);

  // Render typed-array 3D point cloud to Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#080C12';
    ctx.fillRect(0, 0, width, height);

    // Optional ground reference grid
    if (showGrid) {
      ctx.strokeStyle = 'rgba(38, 53, 68, 0.48)';
      ctx.lineWidth = 1;
      for (let gx = -18; gx <= 18; gx += 6) {
        const p1 = projectPoint3D(gx, 0, -10, yaw, pitch, zoom, width, height);
        const p2 = projectPoint3D(gx, 0, 10, yaw, pitch, zoom, width, height);
        if (p1.visible && p2.visible) {
          ctx.beginPath();
          ctx.moveTo(p1.screenX, p1.screenY);
          ctx.lineTo(p2.screenX, p2.screenY);
          ctx.stroke();
        }
      }
      for (let gz = -10; gz <= 10; gz += 5) {
        const p1 = projectPoint3D(-18, 0, gz, yaw, pitch, zoom, width, height);
        const p2 = projectPoint3D(18, 0, gz, yaw, pitch, zoom, width, height);
        if (p1.visible && p2.visible) {
          ctx.beginPath();
          ctx.moveTo(p1.screenX, p1.screenY);
          ctx.lineTo(p2.screenX, p2.screenY);
          ctx.stroke();
        }
      }
    }

    // Optional World Origin Axes Triad
    if (showAxes) {
      const origin = projectPoint3D(0, 0, 0, yaw, pitch, zoom, width, height);
      const axX = projectPoint3D(3.2, 0, 0, yaw, pitch, zoom, width, height);
      const axY = projectPoint3D(0, 3.2, 0, yaw, pitch, zoom, width, height);
      const axZ = projectPoint3D(0, 0, 3.2, yaw, pitch, zoom, width, height);
      if (origin.visible) {
        if (axX.visible) {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(origin.screenX, origin.screenY);
          ctx.lineTo(axX.screenX, axX.screenY);
          ctx.stroke();
        }
        if (axY.visible) {
          ctx.strokeStyle = '#34D399';
          ctx.beginPath();
          ctx.moveTo(origin.screenX, origin.screenY);
          ctx.lineTo(axY.screenX, axY.screenY);
          ctx.stroke();
        }
        if (axZ.visible) {
          ctx.strokeStyle = '#627BFF';
          ctx.beginPath();
          ctx.moveTo(origin.screenX, origin.screenY);
          ctx.lineTo(axZ.screenX, axZ.screenY);
          ctx.stroke();
        }
      }
    }

    const vehX = cloud.trajectory[step * 3];
    const vehY = cloud.trajectory[step * 3 + 1];
    const vehZ = cloud.trajectory[step * 3 + 2];

    if (showLidar) {
      for (let i = 0; i < cloud.pointCount; i++) {
        const px = cloud.points[i * 4];
        const py = cloud.points[i * 4 + 1];
        const pz = cloud.points[i * 4 + 2];
        const proj = projectPoint3D(px, py, pz, yaw, pitch, zoom, width, height);
        if (!proj.visible) {
          continue;
        }

        if (colorMode === 'height') {
          const normH = Math.min(1, Math.max(0, py / 3.8));
          const r = Math.round(0 + normH * 98);
          const g = Math.round(209 - normH * 86);
          const b = 255;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.85)`;
        } else {
          const dx = px - vehX;
          const dz = pz - vehZ;
          const dist = Math.hypot(dx, dz);
          const near = Math.max(0, 1 - dist / 22);
          ctx.fillStyle = `rgba(0, ${Math.round(140 + near * 115)}, 255, ${0.35 + near * 0.6})`;
        }

        const size = Math.max(1.2, Math.min(5.2, (48 / proj.depth) * pointSizeScale));
        ctx.fillRect(proj.screenX, proj.screenY, size, size);
      }
    }

    if (showImuTrajectory) {
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= step; i++) {
        const tx = cloud.trajectory[i * 3];
        const ty = cloud.trajectory[i * 3 + 1];
        const tz = cloud.trajectory[i * 3 + 2];
        const p = projectPoint3D(tx, ty, tz, yaw, pitch, zoom, width, height);
        if (p.visible) {
          if (!started) {
            ctx.moveTo(p.screenX, p.screenY);
            started = true;
          } else {
            ctx.lineTo(p.screenX, p.screenY);
          }
        }
      }
      ctx.stroke();

      const vPos = projectPoint3D(vehX, vehY, vehZ, yaw, pitch, zoom, width, height);
      const vFwd = projectPoint3D(vehX + 2.4, vehY, vehZ, yaw, pitch, zoom, width, height);
      const vUp = projectPoint3D(vehX, vehY + 2.0, vehZ, yaw, pitch, zoom, width, height);
      if (vPos.visible && vFwd.visible && vUp.visible) {
        ctx.strokeStyle = '#00D1FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(vPos.screenX, vPos.screenY);
        ctx.lineTo(vFwd.screenX, vFwd.screenY);
        ctx.stroke();

        ctx.strokeStyle = '#F59E0B';
        ctx.beginPath();
        ctx.moveTo(vPos.screenX, vPos.screenY);
        ctx.lineTo(vUp.screenX, vUp.screenY);
        ctx.stroke();

        ctx.fillStyle = '#F1F5F9';
        ctx.beginPath();
        ctx.arc(vPos.screenX, vPos.screenY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [
    cloud,
    yaw,
    pitch,
    zoom,
    pointSizeScale,
    step,
    showLidar,
    showImuTrajectory,
    showGrid,
    showAxes,
    colorMode,
  ]);

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) {
      return;
    }
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setYaw((prev) => prev + dx * 0.008);
    setPitch((prev) => Math.max(0.08, Math.min(1.25, prev + dy * 0.008)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleReset = () => {
    setYaw(0.55);
    setPitch(0.42);
    setZoom(1.1);
    setPointSizeScale(1.0);
    setPlaybackSpeed(1);
    setStep(32);
    setPlaying(false);
    setShowGrid(true);
    setShowAxes(true);
  };

  return (
    <div ref={containerRef} className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            3D LiDAR–IMU Sensor Fusion Point-Cloud Viewer
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Drag to orbit the typed-array 3D point cloud, tune point size, toggle world grid/axes/trajectory layers, and scrub FAST-LIO2 odometry (Velodyne VLP-16 &amp; Xsens MTi concept).
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-status-dev">Synthetic Demonstration</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-3 font-mono text-xs text-text-primary hover:border-accent-primary/50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Camera</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div
            data-instrument-dark="true"
            className="overflow-hidden rounded-xl border border-[#263544] bg-[#080C12]"
          >
            <canvas
              ref={canvasRef}
              width={720}
              height={340}
              data-testid="lidar-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              aria-label="Interactive 3D synthetic LiDAR point cloud and FAST-LIO2 trajectory canvas"
              className="block w-full h-auto cursor-grab active:cursor-grabbing touch-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263544] bg-[#10161D] px-4 py-2 font-mono text-[11px] text-[#94A3B8]">
              <span>Points: {cloud.pointCount} (Float32Array)</span>
              <span>Frame: {step + 1}/{cloud.trajectorySteps}</span>
              <span>Speed: {playbackSpeed}× · Drag to orbit</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-secondary p-4 lg:col-span-4 space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent-primary px-3 text-xs font-semibold text-[#061018] cursor-pointer"
              >
                {playing ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>

              {([0.5, 1, 2] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  aria-pressed={playbackSpeed === spd}
                  className={`h-9 rounded-lg border px-2 font-mono text-[11px] cursor-pointer ${
                    playbackSpeed === spd
                      ? 'border-accent-primary bg-accent-primary/15 text-accent-primary'
                      : 'border-border-subtle bg-bg-primary text-text-secondary'
                  }`}
                >
                  {spd}×
                </button>
              ))}
            </div>

            <div>
              <div className="flex justify-between font-mono text-xs">
                <label htmlFor="lidar-step" className="text-text-primary">
                  Trajectory Timestamp
                </label>
                <span className="text-accent-primary tabular-nums">t = {(step * 0.1).toFixed(1)}s</span>
              </div>
              <input
                id="lidar-step"
                type="range"
                min={0}
                max={cloud.trajectorySteps - 1}
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                className="lab-slider mt-1.5 w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between font-mono text-[11px]">
                  <label htmlFor="lidar-zoom" className="text-text-primary">Zoom</label>
                  <span className="text-text-secondary tabular-nums">{zoom.toFixed(1)}×</span>
                </div>
                <input
                  id="lidar-zoom"
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="lab-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px]">
                  <label htmlFor="lidar-ptsize" className="text-text-primary">Pt Size</label>
                  <span className="text-text-secondary tabular-nums">{pointSizeScale.toFixed(1)}×</span>
                </div>
                <input
                  id="lidar-ptsize"
                  type="range"
                  min={0.6}
                  max={2.0}
                  step={0.2}
                  value={pointSizeScale}
                  onChange={(e) => setPointSizeScale(Number(e.target.value))}
                  className="lab-slider mt-1.5 w-full"
                />
              </div>
            </div>

            <div className="space-y-1.5 border-t border-border-subtle pt-3 text-xs">
              <div className="font-mono text-[11px] text-text-secondary">Layers &amp; Color Map</div>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="flex items-center gap-1.5 text-text-primary cursor-pointer">
                  <input type="checkbox" checked={showLidar} onChange={(e) => setShowLidar(e.target.checked)} className="accent-[#00D1FF]" />
                  <span>Point Cloud</span>
                </label>
                <label className="flex items-center gap-1.5 text-text-primary cursor-pointer">
                  <input type="checkbox" checked={showImuTrajectory} onChange={(e) => setShowImuTrajectory(e.target.checked)} className="accent-[#34D399]" />
                  <span>Trajectory</span>
                </label>
                <label className="flex items-center gap-1.5 text-text-primary cursor-pointer">
                  <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} className="accent-[#00D1FF]" />
                  <span>Ground Grid</span>
                </label>
                <label className="flex items-center gap-1.5 text-text-primary cursor-pointer">
                  <input type="checkbox" checked={showAxes} onChange={(e) => setShowAxes(e.target.checked)} className="accent-[#627BFF]" />
                  <span>Origin Axes</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setColorMode('height')}
                  aria-pressed={colorMode === 'height'}
                  className={`h-8 rounded-md border font-mono text-[11px] cursor-pointer ${
                    colorMode === 'height'
                      ? 'border-accent-primary bg-accent-primary/15 text-accent-primary'
                      : 'border-border-subtle bg-bg-primary text-text-secondary'
                  }`}
                >
                  Height Map
                </button>
                <button
                  type="button"
                  onClick={() => setColorMode('distance')}
                  aria-pressed={colorMode === 'distance'}
                  className={`h-8 rounded-md border font-mono text-[11px] cursor-pointer ${
                    colorMode === 'distance'
                      ? 'border-accent-primary bg-accent-primary/15 text-accent-primary'
                      : 'border-border-subtle bg-bg-primary text-text-secondary'
                  }`}
                >
                  Range Map
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LidarPointCloudViewer;
