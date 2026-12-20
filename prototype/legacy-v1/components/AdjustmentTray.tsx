import { X } from "lucide-react";
import {
  FRAME_RATES,
  IRIS_OPTIONS,
  ISO_OPTIONS,
  SHUTTER_OPTIONS,
  WB_OPTIONS,
  fpsLabel,
  irisLabel,
  shutterAngle,
  wbLabel,
  type HudField,
  type Settings,
} from "../model";

interface AdjustmentTrayProps {
  field: HudField;
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onClose: () => void;
}

interface TrayDescriptor {
  label: string;
  readout: string;
  options: { label: string; value: string | number }[];
  selected: string | number;
  onSelect: (value: string | number) => void;
  slider?: {
    min: number;
    max: number;
    step: number;
    value: number;
    label: string;
    onChange: (value: number) => void;
  };
}

function describeField(
  field: HudField,
  settings: Settings,
  onChange: (patch: Partial<Settings>) => void,
): TrayDescriptor {
  switch (field) {
    case "fps":
      return {
        label: "FRAME RATE",
        readout: fpsLabel(settings.fps),
        options: FRAME_RATES.map((rate) => ({ label: rate.label, value: rate.value })),
        selected: settings.fps,
        onSelect: (value) => onChange({ fps: Number(value) }),
        slider: {
          min: 0,
          max: FRAME_RATES.length - 1,
          step: 1,
          value: Math.max(
            0,
            FRAME_RATES.findIndex((rate) => rate.value === settings.fps),
          ),
          label: "PROJECT FPS",
          onChange: (index) => onChange({ fps: FRAME_RATES[index].value }),
        },
      };
    case "shutter":
      return {
        label: "SHUTTER",
        readout: `${settings.shutter}  ·  ${shutterAngle(settings.shutter, settings.fps)}`,
        options: SHUTTER_OPTIONS.map((value) => ({ label: value, value })),
        selected: settings.shutter,
        onSelect: (value) => onChange({ shutter: String(value) }),
        slider: {
          min: 0,
          max: SHUTTER_OPTIONS.length - 1,
          step: 1,
          value: Math.max(0, SHUTTER_OPTIONS.indexOf(settings.shutter)),
          label: "SHUTTER SPEED",
          onChange: (index) => onChange({ shutter: SHUTTER_OPTIONS[index] }),
        },
      };
    case "iris":
      return {
        label: "IRIS",
        readout: irisLabel(settings.iris),
        options: IRIS_OPTIONS.map((value) => ({ label: irisLabel(value), value })),
        selected: settings.iris,
        onSelect: (value) => onChange({ iris: Number(value) }),
        slider: {
          min: 0,
          max: IRIS_OPTIONS.length - 1,
          step: 1,
          value: Math.max(0, IRIS_OPTIONS.indexOf(settings.iris)),
          label: "APERTURE",
          onChange: (index) => onChange({ iris: IRIS_OPTIONS[index] }),
        },
      };
    case "iso":
      return {
        label: "ISO",
        readout: String(settings.iso),
        options: ISO_OPTIONS.map((value) => ({ label: String(value), value })),
        selected: settings.iso,
        onSelect: (value) => onChange({ iso: Number(value) }),
        slider: {
          min: 0,
          max: ISO_OPTIONS.length - 1,
          step: 1,
          value: Math.max(0, ISO_OPTIONS.indexOf(settings.iso)),
          label: "SENSITIVITY",
          onChange: (index) => onChange({ iso: ISO_OPTIONS[index] }),
        },
      };
    case "wb":
      return {
        label: "WHITE BALANCE",
        readout: `${wbLabel(settings.wb)}  ·  Tint ${settings.tint > 0 ? "+" : ""}${settings.tint}`,
        options: WB_OPTIONS.map((value) => ({ label: wbLabel(value), value })),
        selected: settings.wb,
        onSelect: (value) => onChange({ wb: Number(value) }),
        slider: {
          min: -20,
          max: 20,
          step: 1,
          value: settings.tint,
          label: "TINT",
          onChange: (value) => onChange({ tint: value }),
        },
      };
  }
}

export function AdjustmentTray({
  field,
  settings,
  onChange,
  onClose,
}: AdjustmentTrayProps) {
  const descriptor = describeField(field, settings, onChange);

  return (
    <>
      <button
        type="button"
        className="tray-scrim"
        aria-label="Close adjustment"
        onClick={onClose}
      />
      <section className="adjustment-tray" role="dialog" aria-label={`${descriptor.label} adjustment`}>
        <div className="tray-head">
          <div className="tray-heading">
            <span className="tray-label">{descriptor.label}</span>
            <span className="tray-readout">{descriptor.readout}</span>
          </div>
          <button type="button" className="tray-close" aria-label="Close" onClick={onClose}>
            <X size={18} strokeWidth={1.4} />
          </button>
        </div>

        <div className="tray-options" role="group" aria-label={`${descriptor.label} presets`}>
          {descriptor.options.map((option) => {
            const selected = option.value === descriptor.selected;
            return (
              <button
                key={String(option.value)}
                type="button"
                className={`tray-option ${selected ? "is-selected" : ""}`}
                aria-pressed={selected}
                onClick={() => descriptor.onSelect(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {descriptor.slider ? (
          <div className="tray-slider">
            <button
              type="button"
              className="stepper"
              aria-label={`Decrease ${descriptor.slider.label}`}
              onClick={() =>
                descriptor.slider?.onChange(
                  Math.max(
                    descriptor.slider.min,
                    descriptor.slider.value - descriptor.slider.step,
                  ),
                )
              }
            >
              −
            </button>
            <input
              type="range"
              min={descriptor.slider.min}
              max={descriptor.slider.max}
              step={descriptor.slider.step}
              value={descriptor.slider.value}
              aria-label={descriptor.slider.label}
              onChange={(event) => descriptor.slider?.onChange(Number(event.target.value))}
              style={
                {
                  "--range-progress": `${
                    ((descriptor.slider.value - descriptor.slider.min) /
                      (descriptor.slider.max - descriptor.slider.min)) *
                    100
                  }%`,
                } as React.CSSProperties
              }
            />
            <button
              type="button"
              className="stepper"
              aria-label={`Increase ${descriptor.slider.label}`}
              onClick={() =>
                descriptor.slider?.onChange(
                  Math.min(
                    descriptor.slider.max,
                    descriptor.slider.value + descriptor.slider.step,
                  ),
                )
              }
            >
              +
            </button>
          </div>
        ) : null}
      </section>
    </>
  );
}
