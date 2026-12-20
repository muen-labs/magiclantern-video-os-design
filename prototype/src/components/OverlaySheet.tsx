import { useState, type CSSProperties } from "react";
import { Focus, Grid3X3, Minus, Palette, Plus, ScanLine, X } from "lucide-react";
import type { Settings } from "../model";

type OverlayId = "zebra" | "falseColor" | "peaking" | "grid";

const OVERLAYS = [
  {
    id: "zebra" as const,
    key: "zebra" as const,
    label: "ZEBRA",
    Icon: ScanLine,
  },
  {
    id: "falseColor" as const,
    key: "falseColor" as const,
    label: "FALSE COLOR",
    Icon: Palette,
  },
  {
    id: "peaking" as const,
    key: "peaking" as const,
    label: "PEAKING",
    Icon: Focus,
  },
  {
    id: "grid" as const,
    key: "guides" as const,
    label: "FRAME / GRID",
    Icon: Grid3X3,
  },
];

interface OverlaySheetProps {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onClose: () => void;
}

export function OverlaySheet({ settings, onChange, onClose }: OverlaySheetProps) {
  const [selected, setSelected] = useState<OverlayId>("zebra");
  const current = OVERLAYS.find((item) => item.id === selected) ?? OVERLAYS[0];
  const isOn = settings[current.key];

  const level =
    selected === "zebra"
      ? {
          label: "ZEBRA THRESHOLD",
          value: settings.zebraLevel,
          min: 60,
          max: 100,
          step: 1,
          set: (value: number) => onChange({ zebraLevel: value }),
        }
      : selected === "peaking"
        ? {
            label: "PEAKING STRENGTH",
            value: settings.peakingLevel,
            min: 0,
            max: 100,
            step: 5,
            set: (value: number) => onChange({ peakingLevel: value }),
          }
        : null;

  const setLevel = (value: number) => {
    if (!level) return;
    level.set(Math.min(level.max, Math.max(level.min, value)));
  };

  return (
    <>
      <button
        type="button"
        className="tray-scrim"
        aria-label="Close overlay controls"
        onClick={onClose}
      />
      <section
        className="overlay-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Overlay controls"
      >
        <div className="overlay-sheet__head">
          <span className="overlay-sheet__title">{current.label}</span>
          <button
            type="button"
            className="tray-close"
            aria-label="Close overlay controls"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.4} />
          </button>
        </div>

        <div className="overlay-sheet__tabs" role="tablist" aria-label="Overlay type">
          {OVERLAYS.map((item) => {
            const TabIcon = item.Icon;
            const tabSelected = item.id === selected;
            const tabOn = settings[item.key];
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`overlay-tab-${item.id}`}
                aria-selected={tabSelected}
                aria-controls="overlay-tabpanel"
                aria-label={`${item.label}: ${tabOn ? "on" : "off"}`}
                className={`overlay-sheet__tab ${tabSelected ? "is-selected" : ""} ${
                  tabOn ? "is-enabled" : ""
                }`}
                onClick={() => setSelected(item.id)}
              >
                <TabIcon size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
                {tabOn ? <span className="overlay-sheet__tab-dot" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>

        <div
          className="overlay-sheet__controls"
          id="overlay-tabpanel"
          role="tabpanel"
          aria-labelledby={`overlay-tab-${selected}`}
        >
          <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-label={`${current.label} overlay`}
            className={`switch-button overlay-sheet__switch ${isOn ? "is-on" : ""}`}
            onClick={() => onChange({ [current.key]: !isOn })}
          >
            <span className="toggle-track" aria-hidden="true">
              <span className="toggle-thumb" />
            </span>
            <span>{isOn ? "ON" : "OFF"}</span>
          </button>

          {level ? (
            <div className="overlay-sheet__level">
              <button
                type="button"
                className="overlay-sheet__step"
                aria-label={`Decrease ${current.label} value`}
                onClick={() => setLevel(level.value - level.step)}
              >
                <Minus size={15} strokeWidth={1.8} aria-hidden="true" />
              </button>
              <input
                type="range"
                min={level.min}
                max={level.max}
                step={level.step}
                value={level.value}
                aria-label={level.label}
                onChange={(event) => setLevel(Number(event.target.value))}
                style={
                  {
                    "--range-progress": `${
                      ((level.value - level.min) / (level.max - level.min)) * 100
                    }%`,
                  } as CSSProperties
                }
              />
              <button
                type="button"
                className="overlay-sheet__step"
                aria-label={`Increase ${current.label} value`}
                onClick={() => setLevel(level.value + level.step)}
              >
                <Plus size={15} strokeWidth={1.8} aria-hidden="true" />
              </button>
              <output className="overlay-sheet__value" aria-live="polite">
                {level.value}%
              </output>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
