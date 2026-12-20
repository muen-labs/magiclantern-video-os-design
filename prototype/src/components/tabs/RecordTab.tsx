import {
  CAPTURE_PRESETS,
  FRAME_RATES,
  OFF_SPEED_RATES,
  QUALITY_OPTIONS,
  qualityLabel,
  type CapturePreset,
  type Settings,
} from "../../model";
import { Segmented } from "../Segmented";
import { ToggleCard } from "../ToggleCard";

interface RecordTabProps {
  settings: Settings;
  onUpdate: (patch: Partial<Settings>) => void;
  preset: CapturePreset;
  recording: boolean;
}

export function RecordTab({ settings, onUpdate, recording }: RecordTabProps) {
  const offSpeedIndex = Math.max(0, OFF_SPEED_RATES.indexOf(settings.offSpeedFps));

  const cycleOffSpeed = () => {
    const next = OFF_SPEED_RATES[(offSpeedIndex + 1) % OFF_SPEED_RATES.length];
    onUpdate({ offSpeedFps: next });
  };

  return (
    <div className={`record-tab ${recording ? "is-locked" : ""}`}>
      <section>
        <div className="section-heading">
          <span>CAPTURE</span>
          <span className="section-note">
            {recording ? "Locked while recording" : "4 stable presets · prototype shortlist"}
          </span>
        </div>
        <div className="capture-grid" role="group" aria-label="Capture preset">
          {CAPTURE_PRESETS.map((option) => {
            const selected = option.id === settings.capturePreset;
            return (
              <button
                key={option.id}
                type="button"
                className={`capture-card ${selected ? "is-selected" : ""}`}
                aria-pressed={selected}
                disabled={recording}
                onClick={() => onUpdate({ capturePreset: option.id })}
              >
                <span className="capture-card-top">
                  <span className="capture-name">{option.name}</span>
                  <span className="capture-family">{option.family}</span>
                </span>
                <span className="capture-note">{option.note}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="record-split">
        <section>
          <div className="section-heading">PROJECT FRAME RATE</div>
          <Segmented
            label="Project frame rate"
            options={FRAME_RATES}
            value={settings.fps}
            onChange={(value) => onUpdate({ fps: value })}
            disabled={recording}
          />
        </section>

        <section>
          <div className="section-heading">OFF-SPEED</div>
          <div className="offspeed-row">
            <button
              type="button"
              role="switch"
              aria-checked={settings.offSpeed}
              className={`switch-button ${settings.offSpeed ? "is-on" : ""}`}
              disabled={recording}
              onClick={() => onUpdate({ offSpeed: !settings.offSpeed })}
            >
              <span className="toggle-track" aria-hidden="true">
                <span className="toggle-thumb" />
              </span>
              <span>{settings.offSpeed ? "ON" : "OFF"}</span>
            </button>
            {settings.offSpeed ? (
              <button
                type="button"
                className="offspeed-target"
                disabled={recording}
                onClick={cycleOffSpeed}
                aria-label={`Off-speed target ${settings.offSpeedFps.toFixed(3)} fps. Click to change.`}
              >
                <span>{settings.offSpeedFps.toFixed(3)}</span>
                <small>FPS</small>
              </button>
            ) : null}
          </div>
        </section>
      </div>

      <section>
        <div className="section-heading">
          <span>RAW QUALITY</span>
          <span className="section-note">{qualityLabel(settings.quality)}</span>
        </div>
        <Segmented
          label="Raw quality"
          options={QUALITY_OPTIONS}
          value={settings.quality}
          onChange={(value) => onUpdate({ quality: value })}
          disabled={recording}
          className="segmented--dense"
        />
      </section>

      <ToggleCard
        label="PRE-RECORD"
        sublabel="Buffer the seconds just before you press REC"
        checked={settings.preRecord}
        onChange={(checked) => onUpdate({ preRecord: checked })}
        disabled={recording}
        className="pre-record"
      />
    </div>
  );
}
