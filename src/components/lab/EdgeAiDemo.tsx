import { useState } from 'react';
import { ArrowUpRight, Cpu, Layers, ShieldCheck } from 'lucide-react';

interface EdgeAiDemoProps {
  onOpenProject: (projectId: string) => void;
}

const PIPELINE_STAGES = [
  {
    id: 'preprocess',
    title: '1. Input Resize & Normalization',
    detail: 'RGB agricultural field frame resized to 640×640 tensor, scaled to [0, 1], CHW layout.',
    note: 'Verified dataset: 4,436 labeled agricultural images across 25 weed species.',
  },
  {
    id: 'onnx',
    title: '2. YOLOv8s ONNX CPU Execution',
    detail: 'Portable CPUExecutionProvider graph execution eliminating discrete GPU hardware dependency.',
    note: 'Verified benchmark: ~450 ms end-to-end CPU inference latency.',
  },
  {
    id: 'nms',
    title: '3. Non-Max Suppression & Class Output',
    detail: 'Filters overlapping candidate boxes across 25 distinct weed classes with high precision.',
    note: 'Verified evaluation: 98.7% mAP@0.5 · 97.2% Precision.',
  },
];

export function EdgeAiDemo({ onOpenProject }: EdgeAiDemoProps) {
  const [selectedStage, setSelectedStage] = useState(PIPELINE_STAGES[1].id);
  const activeStage =
    PIPELINE_STAGES.find((s) => s.id === selectedStage) ?? PIPELINE_STAGES[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Edge AI Deployment Bench — AgriVision (YOLOv8s ONNX)
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Inspect the verified AgriVision edge computer-vision deployment architecture and recorded evaluation benchmarks. In-browser live inference is intentionally disabled until a quantized ONNX weight artifact is hosted.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenProject('agrivision')}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent-primary/45 bg-accent-primary/10 px-3 font-mono text-xs text-accent-primary hover:bg-accent-primary hover:text-[#061018] cursor-pointer"
        >
          <span>AgriVision Case Study</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Verified Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'mAP@0.5', value: '98.7%' },
          { label: 'Precision', value: '97.2%' },
          { label: 'Dataset', value: '4,436 imgs' },
          { label: 'Weed Classes', value: '25 species' },
          { label: 'CPU Runtime', value: '~450 ms' },
        ].map((m) => (
          <div key={m.label} className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
            <div className="font-mono text-[10px] text-text-secondary">{m.label}</div>
            <div className="mt-1 font-display text-base font-semibold text-text-primary tabular-nums">
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Pipeline Inspector */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-6">
          {PIPELINE_STAGES.map((stage) => {
            const active = stage.id === selectedStage;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedStage(stage.id)}
                aria-pressed={active}
                className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-accent-primary bg-surface-card'
                    : 'border-border-subtle bg-bg-secondary/70 hover:border-border-subtle'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-accent-primary">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{stage.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {stage.detail}
                </p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-5 lg:col-span-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-status-ok">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Honest Benchmark Verification (No Fake Detections)</span>
            </div>
            <h4 className="mt-2 font-display text-base font-semibold text-text-primary">
              {activeStage.title}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
              {activeStage.note}
            </p>

            <div
              data-instrument-dark="true"
              className="mt-4 rounded-lg border border-[#263544] bg-[#060B12] p-3.5 font-mono text-[11px] leading-relaxed text-[#CBD5E1]"
            >
              <div className="text-[#00D1FF]">// ONNX Runtime Web Drop-In Architecture</div>
              <pre className="mt-1.5 overflow-x-auto whitespace-pre">
{`// Ready for real agrivision_yolov8s.onnx model weights:
const session = await ort.InferenceSession.create(
  \`\${import.meta.env.BASE_URL}models/agrivision_yolov8s.onnx\`,
  { executionProviders: ["wasm"] }
);
const outputs = await session.run({ images: inputTensor });`}
              </pre>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-bg-primary p-3 text-xs text-text-secondary">
            <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
            <span>
              Browser weights are not bundled to keep initial bundle size fast and avoid fabricated synthetic bounding boxes. Drop <code className="font-mono text-text-primary">agrivision_yolov8s.onnx</code> into <code className="font-mono text-text-primary">/public/models/</code> to enable live WebAssembly inference.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EdgeAiDemo;
