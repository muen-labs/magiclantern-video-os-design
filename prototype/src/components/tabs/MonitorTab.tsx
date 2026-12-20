import {
  PREVIEW_NOTES,
  PREVIEW_OPTIONS,
  type Settings,
} from "../../model";
import { Segmented } from "../Segmented";
import { ToggleCard } from "../ToggleCard";

interface MonitorTabProps {
  settings: Settings;
  onUpdate: (patch: Partial<Settings>) => void;
  recording: boolean;
}

export function MonitorTab({ settings, onUpdate, recording }: MonitorTabProps) {
  return (
    <div className="monitor-tab">
      <section>
        <div className="section-heading">
          <span>RAW PREVIEW</span>
          <span className="section-note">
            {recording ? "Locked while recording" : "What the LCD shows in video mode"}
          </span>
        </div>
        <Segmented
          label="Raw preview mode"
          options={PREVIEW_OPTIONS}
          value={settings.previewMode}
          onChange={(value) => onUpdate({ previewMode: value })}
          disabled={recording}
        />
        <p className="preview-note">{PREVIEW_NOTES[settings.previewMode]}</p>
      </section>

      <section>
        <div className="section-heading">
          <span>OVERLAYS</span>
          <span className="section-note">Switch off what you do not need</span>
        </div>
        <div className="overlay-grid">
          <ToggleCard
            label="ZEBRA"
            sublabel="Exposure clipping"
            checked={settings.zebra}
            onChange={(checked) => onUpdate({ zebra: checked })}
            className="overlay-toggle"
          />
          <ToggleCard
            label="FALSE COLOR"
            sublabel="Exposure map"
            checked={settings.falseColor}
            onChange={(checked) => onUpdate({ falseColor: checked })}
            className="overlay-toggle"
          />
          <ToggleCard
            label="PEAKING"
            sublabel="Focus edges"
            checked={settings.peaking}
            onChange={(checked) => onUpdate({ peaking: checked })}
            className="overlay-toggle"
          />
          <ToggleCard
            label="FRAME / GRID"
            sublabel="Cropmark overlay"
            checked={settings.guides}
            onChange={(checked) => onUpdate({ guides: checked })}
            className="overlay-toggle"
          />
          <ToggleCard
            label="MAGIC ZOOM"
            sublabel="Focus magnifier"
            checked={settings.magicZoom}
            onChange={(checked) => onUpdate({ magicZoom: checked })}
            className="overlay-toggle"
          />
          <ToggleCard
            label="HISTOGRAM"
            sublabel="Tone / clipping"
            checked={settings.histogram}
            onChange={(checked) => onUpdate({ histogram: checked })}
            className="overlay-toggle"
          />
          <ToggleCard
            label="WAVEFORM"
            sublabel="RGB / luma"
            checked={settings.waveform}
            onChange={(checked) => onUpdate({ waveform: checked })}
            className="overlay-toggle"
          />
          <ToggleCard
            label="VECTORSCOPE"
            sublabel="Saturation / hue"
            checked={settings.vectorscope}
            onChange={(checked) => onUpdate({ vectorscope: checked })}
            className="overlay-toggle"
          />
        </div>
      </section>

      <section className="monitor-keep">
        <span className="monitor-keep-tag">ML BACKEND</span>
        <div className="monitor-keep-copy">
          <strong>MONITORING, NOT A RECORDER</strong>
          <span>These switches map onto ML overlay modules. Recording and raw capture stay with ML.</span>
        </div>
      </section>

      <p className="monitor-footnote">
        The record page reads and changes these same values. No second settings store.
      </p>
    </div>
  );
}
