import { timecode, type CapturePreset, type Settings, type TabId } from "../model";
import { RecordTab } from "./tabs/RecordTab";
import { MonitorTab } from "./tabs/MonitorTab";
import { AudioTab } from "./tabs/AudioTab";
import { MediaTab } from "./tabs/MediaTab";
import { SetupTab } from "./tabs/SetupTab";

const TABS: { id: TabId; label: string }[] = [
  { id: "record", label: "RECORD" },
  { id: "monitor", label: "MONITOR" },
  { id: "audio", label: "AUDIO" },
  { id: "media", label: "MEDIA" },
  { id: "setup", label: "SETUP" },
];

interface DashboardProps {
  tab: TabId;
  onTabChange: (tab: TabId) => void;
  settings: Settings;
  onUpdate: (patch: Partial<Settings>) => void;
  recording: boolean;
  elapsedMs: number;
  preset: CapturePreset;
  onExit: () => void;
  sdConfirmOpen: boolean;
  onRequestSdFrequency: (frequency: Settings["sdFrequency"]) => void;
  onCancelSd: () => void;
  onConfirmSd: () => void;
  onReset: () => void;
}

export function Dashboard({
  tab,
  onTabChange,
  settings,
  onUpdate,
  recording,
  elapsedMs,
  preset,
  onExit,
  sdConfirmOpen,
  onRequestSdFrequency,
  onCancelSd,
  onConfirmSd,
  onReset,
}: DashboardProps) {
  return (
    <section className="dashboard" aria-label="Video settings">
      <header className="dash-header">
        <div className="dash-tabs" role="tablist" aria-label="Settings sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls={`panel-${item.id}`}
              className={`dash-tab ${tab === item.id ? "is-active" : ""}`}
              onClick={() => onTabChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="dash-header-right">
          {recording ? (
            <div className="dash-rec" aria-live="polite">
              <span className="rec-dot" />
              <span>{timecode(elapsedMs, settings.fps)}</span>
            </div>
          ) : null}
          <button
            type="button"
            className="live-return"
            onClick={onExit}
            title="Return to the record page"
          >
            <span>RECORD</span>
          </button>
        </div>
      </header>

      <div
        className="dash-body"
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
      >
        {tab === "record" ? (
          <RecordTab
            settings={settings}
            onUpdate={onUpdate}
            preset={preset}
            recording={recording}
          />
        ) : null}
        {tab === "monitor" ? (
          <MonitorTab settings={settings} onUpdate={onUpdate} recording={recording} />
        ) : null}
        {tab === "audio" ? (
          <AudioTab settings={settings} onUpdate={onUpdate} recording={recording} />
        ) : null}
        {tab === "media" ? (
          <MediaTab
            settings={settings}
            recording={recording}
            onUpdate={onUpdate}
            sdConfirmOpen={sdConfirmOpen}
            onRequestSdFrequency={onRequestSdFrequency}
            onCancelSd={onCancelSd}
            onConfirmSd={onConfirmSd}
          />
        ) : null}
        {tab === "setup" ? (
          <SetupTab settings={settings} onUpdate={onUpdate} onReset={onReset} />
        ) : null}
      </div>
    </section>
  );
}
