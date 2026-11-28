import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { DEBUG_SCENARIOS } from '../../utils/phase2Engines';

export function DebugChallenge() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const scenario = DEBUG_SCENARIOS[scenarioIdx] ?? DEBUG_SCENARIOS[0];
  const selectedOption =
    scenario.options.find((o) => o.id === selectedChoiceId) ?? null;

  const handleSelectChoice = (optionId: string) => {
    setSelectedChoiceId(optionId);
    const chosen = scenario.options.find((o) => o.id === optionId);
    if (chosen?.isCorrect && !solvedIds.includes(scenario.id)) {
      setSolvedIds((prev) => [...prev, scenario.id]);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            &ldquo;Debug This System&rdquo; — Embedded Troubleshooting Bench
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Diagnose realistic hardware–firmware integration failures across SPI, I2C, and RTOS/BLE systems using bench symptoms and bus behavior.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-accent-primary tabular-nums">
            Solved: {solvedIds.length} / {DEBUG_SCENARIOS.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedChoiceId(null);
              setSolvedIds([]);
              setScenarioIdx(0);
            }}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle bg-bg-secondary px-2.5 font-mono text-[11px] text-text-secondary hover:text-text-primary cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Case Switcher */}
      <div className="flex flex-wrap gap-2">
        {DEBUG_SCENARIOS.map((item, idx) => {
          const solved = solvedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setScenarioIdx(idx);
                setSelectedChoiceId(null);
              }}
              aria-pressed={scenarioIdx === idx}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs cursor-pointer ${
                scenarioIdx === idx
                  ? 'border-accent-primary bg-accent-primary/15 text-accent-primary'
                  : 'border-border-subtle bg-bg-secondary text-text-secondary hover:text-text-primary'
              }`}
            >
              <span>Case 0{idx + 1}</span>
              {solved && <CheckCircle2 className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Bench Evidence Card */}
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-5 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-accent-primary">
            <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{scenario.title}</span>
          </div>

          <div
            data-instrument-dark="true"
            className="rounded-lg border border-[#263544] bg-[#060B12] p-4 font-mono text-xs leading-relaxed text-[#CBD5E1]"
          >
            <div className="text-[10px] text-[#00D1FF]">BENCH OBSERVATION</div>
            <p className="mt-2">{scenario.symptom}</p>
          </div>
        </div>

        {/* Root-Cause Diagnosis Selection */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-5 lg:col-span-7">
          <div className="space-y-2.5">
            <div className="font-mono text-xs text-text-secondary">
              Select the most likely engineering root cause:
            </div>
            {scenario.options.map((option, idx) => {
              const picked = selectedChoiceId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectChoice(option.id)}
                  className={`w-full rounded-lg border p-3.5 text-left text-xs transition-colors cursor-pointer ${
                    picked
                      ? option.isCorrect
                        ? 'border-emerald-400 bg-emerald-500/12 text-text-primary'
                        : 'border-rose-400 bg-rose-500/12 text-text-primary'
                      : 'border-border-subtle bg-bg-primary text-text-primary hover:border-accent-primary/50'
                  }`}
                >
                  <span className="font-mono text-accent-primary uppercase mr-2">
                    [{String.fromCharCode(65 + idx)}]
                  </span>
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          {selectedOption && (
            <div
              className={`rounded-lg border p-3.5 text-xs ${
                selectedOption.isCorrect
                  ? 'border-emerald-500/45 bg-emerald-500/10 text-text-primary'
                  : 'border-rose-500/45 bg-rose-500/10 text-text-primary'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono font-semibold">
                {selectedOption.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-400">Root Cause Confirmed</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
                    <span className="text-rose-400">Not the primary fault</span>
                  </>
                )}
              </div>
              <p className="mt-1.5 leading-relaxed text-text-secondary">
                {selectedOption.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DebugChallenge;
