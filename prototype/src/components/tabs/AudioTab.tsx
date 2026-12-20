import {
  ANALOG_GAINS,
  AUDIO_INPUTS,
  SAMPLE_RATES,
  type Settings,
} from "../../model";
import { Segmented } from "../Segmented";
import { ToggleCard } from "../ToggleCard";

interface AudioTabProps {
  settings: Settings;
  onUpdate: (patch: Partial<Settings>) => void;
  recording: boolean;
}

export function AudioTab({ settings, onUpdate, recording }: AudioTabProps) {
  const gainIndex = Math.max(0, ANALOG_GAINS.indexOf(settings.analogGain));
  const audioDisabled = !settings.audioEnabled;

  const setGainAt = (index: number) => {
    const nextIndex = Math.min(ANALOG_GAINS.length - 1, Math.max(0, index));
    onUpdate({ analogGain: ANALOG_GAINS[nextIndex] });
  };

  const stepDelay = (delta: number) => {
    onUpdate({ audioDelay: Math.min(32, Math.max(0, settings.audioDelay + delta)) });
  };

  return (
    <div className="audio-tab">
      <div className="audio-head">
        <ToggleCard
          label="MLV AUDIO"
          sublabel="Record stereo into the MLV"
          checked={settings.audioEnabled}
          onChange={(checked) => onUpdate({ audioEnabled: checked })}
          disabled={recording}
          className="audio-enable"
        />
        <section className="audio-rate">
          <div className="section-heading">SAMPLE RATE</div>
          <Segmented
            label="Audio sample rate"
            options={SAMPLE_RATES.map((value) => ({ value, label: value }))}
            value={settings.sampleRate}
            onChange={(value) => onUpdate({ sampleRate: value })}
            disabled={audioDisabled || recording}
          />
        </section>
      </div>

      <div
        className={`audio-meter-panel ${recording && settings.audioEnabled ? "is-live" : ""} ${
          audioDisabled ? "is-off" : ""
        }`}
        aria-label="Audio input levels"
      >
        <div className="meter-row">
          <span className="meter-channel">L</span>
          <div className="meter-track">
            <div className="meter-fill meter-fill-l" />
            <span className="meter-mark meter-mark-12" />
            <span className="meter-mark meter-mark-3" />
          </div>
          <span className="meter-db">{settings.audioEnabled ? "−12.4" : "−∞"}</span>
        </div>
        <div className="meter-row">
          <span className="meter-channel">R</span>
          <div className="meter-track">
            <div className="meter-fill meter-fill-r" />
            <span className="meter-mark meter-mark-12" />
            <span className="meter-mark meter-mark-3" />
          </div>
          <span className="meter-db">{settings.audioEnabled ? "−14.1" : "−∞"}</span>
        </div>
      </div>

      <div className="audio-controls">
        <section>
          <div className="section-heading">INPUT</div>
          <Segmented
            label="Audio input"
            options={AUDIO_INPUTS}
            value={settings.audioInput}
            onChange={(value) => onUpdate({ audioInput: value })}
            disabled={audioDisabled || recording}
          />
        </section>

        <section>
          <div className="section-heading">
            <span>ANALOG GAIN</span>
            <span className="section-value">+{settings.analogGain} dB</span>
          </div>
          <div className="gain-control">
            <button
              type="button"
              className="stepper"
              aria-label="Decrease analog gain"
              disabled={audioDisabled || recording}
              onClick={() => setGainAt(gainIndex - 1)}
            >
              −
            </button>
            <input
              type="range"
              min={0}
              max={ANALOG_GAINS.length - 1}
              step={1}
              value={gainIndex}
              aria-label="Analog gain"
              disabled={audioDisabled || recording}
              onChange={(event) => setGainAt(Number(event.target.value))}
              style={
                {
                  "--range-progress": `${(gainIndex / (ANALOG_GAINS.length - 1)) * 100}%`,
                } as React.CSSProperties
              }
            />
            <button
              type="button"
              className="stepper"
              aria-label="Increase analog gain"
              disabled={audioDisabled || recording}
              onClick={() => setGainAt(gainIndex + 1)}
            >
              +
            </button>
          </div>
        </section>
      </div>

      <div className="audio-bottom">
        <ToggleCard
          label="AGC"
          sublabel="Automatic gain"
          checked={settings.agc}
          onChange={(checked) => onUpdate({ agc: checked })}
          disabled={audioDisabled || recording}
          className="audio-toggle"
        />
        <ToggleCard
          label="WIND FILTER"
          sublabel="High-pass"
          checked={settings.windFilter}
          onChange={(checked) => onUpdate({ windFilter: checked })}
          disabled={audioDisabled || recording}
          className="audio-toggle"
        />
        <div className={`delay-control ${audioDisabled ? "is-disabled" : ""}`}>
          <div className="toggle-copy">
            <span className="toggle-label">AUDIO DELAY</span>
            <span className="toggle-sub">Align with picture</span>
          </div>
          <div className="delay-stepper">
            <button
              type="button"
              className="stepper stepper--small"
              aria-label="Decrease audio delay"
              disabled={audioDisabled || settings.audioDelay === 0}
              onClick={() => stepDelay(-1)}
            >
              −
            </button>
            <span className="delay-value">{settings.audioDelay} fr</span>
            <button
              type="button"
              className="stepper stepper--small"
              aria-label="Increase audio delay"
              disabled={audioDisabled || settings.audioDelay === 32}
              onClick={() => stepDelay(1)}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <p className="audio-info">
        EOS M: 3.5 mm stereo input. Headphone monitoring is not available on this body.
      </p>
    </div>
  );
}
