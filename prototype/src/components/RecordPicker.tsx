import { X } from "lucide-react";
import {
  CAPTURE_PRESETS,
  FRAME_RATES,
  IRIS_OPTIONS,
  ISO_OPTIONS,
  SHUTTER_OPTIONS,
  WB_OPTIONS,
  fpsLabel,
  irisLabel,
  shutterAngle,
  wbLabel,
  type CapturePreset,
  type RecordField,
  type Settings,
} from "../model";

interface RecordPickerProps {
  field: RecordField;
  settings: Settings;
  preset: CapturePreset;
  onChange: (patch: Partial<Settings>) => void;
  onClose: () => void;
}

interface PickerOption {
  value: string | number;
  main: string;
}

interface PickerDescriptor {
  label: string;
  readout: string;
  options: PickerOption[];
  selected: string | number;
  onSelect: (value: string | number) => void;
}

function describeField(
  field: RecordField,
  settings: Settings,
  preset: CapturePreset,
  onChange: (patch: Partial<Settings>) => void,
): PickerDescriptor {
  switch (field) {
    case "mode":
      return {
        label: "RESOLUTION",
        readout: preset.short,
        options: CAPTURE_PRESETS.map((option) => ({
          value: option.id,
          main: option.short,
        })),
        selected: settings.capturePreset,
        onSelect: (value) => onChange({ capturePreset: String(value) }),
      };

    case "fps":
      return {
        label: "FRAME RATE",
        readout: `${fpsLabel(settings.fps)} fps`,
        options: FRAME_RATES.map((rate) => ({
          value: rate.value,
          main: rate.label,
        })),
        selected: settings.fps,
        onSelect: (value) => onChange({ fps: Number(value) }),
      };

    case "shutter":
      return {
        label: "SHUTTER ANGLE",
        readout:
          settings.shutter === "Auto"
            ? "AUTO"
            : `${shutterAngle(settings.shutter, settings.fps)} · ${settings.shutter} s`,
        options: SHUTTER_OPTIONS.map((value) => ({
          value,
          main: shutterAngle(value, settings.fps),
        })),
        selected: settings.shutter,
        onSelect: (value) => onChange({ shutter: String(value) }),
      };

    case "iris":
      return {
        label: "IRIS",
        readout: irisLabel(settings.iris),
        options: IRIS_OPTIONS.map((value) => ({
          value,
          main: irisLabel(value),
        })),
        selected: settings.iris,
        onSelect: (value) => onChange({ iris: Number(value) }),
      };

    case "iso":
      return {
        label: "ISO",
        readout: String(settings.iso),
        options: ISO_OPTIONS.map((value) => ({
          value,
          main: String(value),
        })),
        selected: settings.iso,
        onSelect: (value) => onChange({ iso: Number(value) }),
      };

    case "wb":
      return {
        label: "WHITE BALANCE",
        readout: wbLabel(settings.wb),
        options: WB_OPTIONS.map((value) => ({
          value,
          main: wbLabel(value),
        })),
        selected: settings.wb,
        onSelect: (value) => onChange({ wb: Number(value) }),
      };
  }
}

export function RecordPicker({
  field,
  settings,
  preset,
  onChange,
  onClose,
}: RecordPickerProps) {
  const descriptor = describeField(field, settings, preset, onChange);

  return (
    <>
      <button
        type="button"
        className="tray-scrim"
        aria-label="Close value picker"
        onClick={onClose}
      />
      <section
        className="rec-picker"
        role="dialog"
        aria-modal="true"
        aria-label={`${descriptor.label} value picker`}
      >
        <div className="tray-head">
          <span className="tray-readout" aria-live="polite">
            {descriptor.readout}
          </span>
          <button type="button" className="tray-close" aria-label="Close" onClick={onClose}>
            <X size={18} strokeWidth={1.4} />
          </button>
        </div>

        <div
          className={`tray-options rec-picker__options rec-picker__options--${field}`}
          role="group"
          aria-label={`${descriptor.label} presets`}
        >
          {descriptor.options.map((option) => {
            const selected = option.value === descriptor.selected;
            return (
              <button
                key={String(option.value)}
                type="button"
                className={`tray-option rec-picker__option ${selected ? "is-selected" : ""}`}
                aria-pressed={selected}
                onClick={() => descriptor.onSelect(option.value)}
              >
                <span className="rec-picker__option-main">{option.main}</span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
