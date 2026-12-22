import type { Settings } from "../../model";

interface MediaTabProps {
  settings: Settings;
  recording: boolean;
  sdConfirmOpen: boolean;
  onUpdate: (patch: Partial<Settings>) => void;
  onRequestSdFrequency: (frequency: Settings["sdFrequency"]) => void;
  onCancelSd: () => void;
  onConfirmSd: () => void;
}

export function MediaTab({
  settings,
  recording,
  sdConfirmOpen,
  onUpdate,
  onRequestSdFrequency,
  onCancelSd,
  onConfirmSd,
}: MediaTabProps) {
  const overclocked = settings.sdFrequency === "160";

  return (
    <div className="media-tab">
      <div className="media-overview">
        <div className="media-card">
          <div className="micro-label">SD CARD</div>
          <div className="storage-main">
            <span className="storage-number">47.2</span>
            <span className="storage-unit">GB free of 64</span>
          </div>
          <div className="storage-meter" aria-hidden="true">
            <span style={{ width: "73.8%" }} />
          </div>
        </div>
        <div className="media-stat">
          <span className="micro-label">EST. RAW</span>
          <strong>
            18 <small>min</small>
          </strong>
          <span className="stat-foot">HD 1080p · 14-bit lossless</span>
        </div>
        <div className="media-stat">
          <span className="micro-label">MEASURED WRITE</span>
          <strong>
            62.4 <small>MB/s</small>
          </strong>
          <span className="stat-foot">
            {overclocked && settings.sdRestartRequired
              ? "160 MHz · pending restart"
              : overclocked
                ? "160 MHz"
                : "Standard timing"}
          </span>
        </div>
      </div>

      <section>
        <div className="section-heading">
          <span>SD INTERFACE</span>
          <span className="section-note">Restart required after a change</span>
        </div>
        <div className="sd-options" role="group" aria-label="SD interface frequency">
          <button
            type="button"
            className={`sd-option ${!overclocked ? "is-selected" : ""}`}
            aria-pressed={!overclocked}
            disabled={recording}
            onClick={() => onRequestSdFrequency("standard")}
          >
            <span className="sd-option-name">Standard</span>
            <span className="sd-option-note">Camera default timing</span>
          </button>
          <button
            type="button"
            className={`sd-option sd-option--overclock ${overclocked ? "is-selected" : ""}`}
            aria-pressed={overclocked}
            disabled={recording}
            onClick={() => onRequestSdFrequency("160")}
          >
            <span className="sd-option-name">
              160 MHz <em>OVERCLOCK</em>
            </span>
            <span className="sd-option-note">About 70 MB/s on EOS M</span>
          </button>
        </div>
        <p className="sd-footnote">
          Only the well-tested 160 MHz step is offered here; 192/240 MHz stay in ML for now.
        </p>
      </section>

      {settings.sdRestartRequired ? (
        <div className="restart-notice" role="status">
          <span className="restart-badge">RESTART REQUIRED</span>
          <span>Power off and on to apply the SD interface change.</span>
        </div>
      ) : null}

      <div className="media-health" aria-label="Recording buffer health">
        <div className="health-block health-buffer">
          <div className="micro-label">BUFFER HEALTH</div>
          <div className="health-line">
            <div className="health-meter" aria-hidden="true">
              <span style={{ width: "18%" }} />
            </div>
            <span className="health-value">18% · stable</span>
          </div>
        </div>
        <div className="health-block">
          <div className="micro-label">DROPPED FRAMES</div>
          <div className="health-line health-line--number">
            <strong>0</strong>
            <span>this session</span>
          </div>
        </div>
      </div>

      <div className="sd-access-row">
        <div>
          <div className="micro-label">ACCESS MODE</div>
          <span className="access-help">SDR104 is default. Try SDR50 only if the card is unhappy.</span>
        </div>
        <div className="access-switch" role="group" aria-label="SD access mode">
          {(["SDR104", "SDR50"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`access-button ${settings.sdAccessMode === mode ? "is-selected" : ""}`}
              aria-pressed={settings.sdAccessMode === mode}
              disabled={recording}
              onClick={() => onUpdate({ sdAccessMode: mode, sdRestartRequired: true })}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {sdConfirmOpen ? (
        <div className="sd-confirm-layer" role="presentation">
          <button
            type="button"
            className="sd-confirm-scrim"
            aria-label="Cancel SD overclock"
            onClick={onCancelSd}
          />
          <div
            className="sd-confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sd-confirm-title"
            aria-describedby="sd-confirm-copy"
          >
            <div className="micro-label">SD INTERFACE · OVERCLOCK</div>
            <h2 id="sd-confirm-title">Switch to 160 MHz?</h2>
            <p id="sd-confirm-copy">
              This raises the EOS M SD interface to roughly 70 MB/s. It takes effect after a
              restart and can put card data at risk.
            </p>
            <p className="confirm-advice">Back up today&apos;s clips and use a known-good card.</p>
            <div className="confirm-actions">
              <button type="button" className="button button--quiet" onClick={onCancelSd}>
                Cancel
              </button>
              <button type="button" className="button button--warning" onClick={onConfirmSd}>
                Apply · restart later
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
