import { MENU_AUTO_EXITS, SCREEN_DIMS, type Settings } from "../../model";
import { Segmented } from "../Segmented";
import { ToggleCard } from "../ToggleCard";

interface SetupTabProps {
  settings: Settings;
  onUpdate: (patch: Partial<Settings>) => void;
  onReset: () => void;
}

export function SetupTab({ settings, onUpdate, onReset }: SetupTabProps) {
  return (
    <div className="setup-tab">
      <div className="setup-status">
        <span className="setup-status-mark">RECORD PAGE</span>
        <div className="setup-status-copy">
          <strong>ONE SET OF ML VALUES, TWO VIEWS</strong>
          <span>
            The record page reads and changes these same ML values. The recorder itself stays
            with Magic Lantern.
          </span>
        </div>
      </div>

      <div className="setup-grid">
        <section>
          <div className="section-heading">SCREEN DIMMING</div>
          <Segmented
            label="Screen dimming timeout"
            options={SCREEN_DIMS.map((value) => ({ value, label: value }))}
            value={settings.screenDim}
            onChange={(value) => onUpdate({ screenDim: value })}
          />
        </section>

        <section>
          <div className="section-heading">RETURN TO RECORD</div>
          <Segmented
            label="Auto-return to the record page"
            options={MENU_AUTO_EXITS.map((value) => ({ value, label: value }))}
            value={settings.menuAutoExit}
            onChange={(value) => onUpdate({ menuAutoExit: value })}
          />
        </section>

        <ToggleCard
          label="TOUCH FEEDBACK"
          sublabel="Short beep on accepted input"
          checked={settings.touchBeep}
          onChange={(checked) => onUpdate({ touchBeep: checked })}
          className="setup-toggle setup-toggle--wide"
        />
      </div>

      <section className="about-panel">
        <div className="about-item">
          <span className="micro-label">CAMERA</span>
          <span>Canon EOS M · firmware 2.0.2</span>
        </div>
        <div className="about-item">
          <span className="micro-label">BACKEND</span>
          <span>Danne Crop mood · ML recording path kept</span>
        </div>
        <div className="about-item">
          <span className="micro-label">INTERFACE</span>
          <span>Video OS 0.3 · design prototype</span>
        </div>
        <div className="about-item about-item--license">
          <span className="micro-label">LICENCE</span>
          <span>GPL-2.0 · camera-side open source</span>
        </div>
      </section>

      <section className="controls-panel" aria-label="Key mapping">
        <div className="control-item">
          <span className="control-key">MENU</span>
          <span className="control-copy">
            Settings
            <small>Back to the record page</small>
          </span>
        </div>
        <div className="control-item">
          <span className="control-key">TABS</span>
          <span className="control-copy">
            Five sections
            <small>Grouped by task</small>
          </span>
        </div>
        <div className="control-item">
          <span className="control-key">REC</span>
          <span className="control-copy">
            Start / stop
            <small>ML records; the record page stays</small>
          </span>
        </div>
      </section>

      <div className="setup-footer">
        <span>Changes are stored by Magic Lantern on the card.</span>
        <button type="button" className="button button--quiet reset-button" onClick={onReset}>
          RESET INTERFACE SETTINGS
        </button>
      </div>
    </div>
  );
}
