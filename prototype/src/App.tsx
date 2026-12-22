import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BmpccReference,
  type BmpccReferenceId,
} from "./components/BmpccReference";
import { CameraQuickHud } from "./components/CameraQuickHud";
import { CameraVideoMenu } from "./components/CameraVideoMenu";
import { Dashboard } from "./components/Dashboard";
import { LiveView, SCENES } from "./components/LiveView";
import { MenuModeStudy } from "./components/MenuModeStudy";
import { MlNativeHud, type VuMeterSize } from "./components/MlNativeHud";
import { OverlaySheet } from "./components/OverlaySheet";
import { RecordHud } from "./components/RecordHud";
import { RecordPicker } from "./components/RecordPicker";
import {
  CAPTURE_PRESETS,
  DEFAULT_SETTINGS,
  timecode,
  type RecordField,
  type SceneId,
  type Settings,
  type TabId,
} from "./model";

type View = "record" | "settings";
type WorkspaceMode = "concept" | "capture" | "camera" | "menu" | "video";

function PrototypeHeader({
  scene,
  onSceneChange,
  compare,
  onCompareChange,
  workspace,
  onWorkspaceChange,
}: {
  scene: SceneId;
  onSceneChange: (scene: SceneId) => void;
  compare: boolean;
  onCompareChange: (compare: boolean) => void;
  workspace: WorkspaceMode;
  onWorkspaceChange: (workspace: WorkspaceMode) => void;
}) {
  return (
    <header className="page-head">
      <div className="brand-lockup">
        <div className="brand-line">
          <span className="brand-eos">EOS M</span>
          <span className="brand-slash">/</span>
          <span className="brand-product">VIDEO OS</span>
        </div>
        <span className="prototype-badge">PROTOTYPE 03</span>
      </div>

      <div className="header-controls">
        <div className="scene-switcher" role="group" aria-label="Workspace">
          <span className="scene-switcher-label">MODE</span>
          <div className="scene-buttons">
            <button
              type="button"
              className={`scene-button ${workspace === "concept" ? "is-selected" : ""}`}
              aria-pressed={workspace === "concept"}
              onClick={() => onWorkspaceChange("concept")}
            >
              CONCEPT
            </button>
            <button
              type="button"
              className={`scene-button ${workspace === "capture" ? "is-selected" : ""}`}
              aria-pressed={workspace === "capture"}
              onClick={() => onWorkspaceChange("capture")}
            >
              CAMERA 1:1
            </button>
            <button
              type="button"
              className={`scene-button ${workspace === "camera" ? "is-selected" : ""}`}
              aria-pressed={workspace === "camera"}
              onClick={() => onWorkspaceChange("camera")}
            >
              CAMERA HUD
            </button>
            <button
              type="button"
              className={`scene-button ${workspace === "menu" ? "is-selected" : ""}`}
              aria-pressed={workspace === "menu"}
              onClick={() => onWorkspaceChange("menu")}
            >
              MENU STUDY
            </button>
            <button
              type="button"
              className={`scene-button ${workspace === "video" ? "is-selected" : ""}`}
              aria-pressed={workspace === "video"}
              onClick={() => onWorkspaceChange("video")}
            >
              VIDEO MENU
            </button>
          </div>
        </div>

        {workspace === "concept" ? (
        <div className="scene-switcher" role="group" aria-label="Review layout">
          <span className="scene-switcher-label">VIEW</span>
          <div className="scene-buttons">
            <button
              type="button"
              className={`scene-button ${!compare ? "is-selected" : ""}`}
              aria-pressed={!compare}
              onClick={() => onCompareChange(false)}
            >
              SINGLE
            </button>
            <button
              type="button"
              className={`scene-button ${compare ? "is-selected" : ""}`}
              aria-pressed={compare}
              onClick={() => onCompareChange(true)}
            >
              COMPARE
            </button>
          </div>
        </div>
        ) : null}

        <div className="scene-switcher" role="group" aria-label="Preview scene">
          <span className="scene-switcher-label">SCENE</span>
          <div className="scene-buttons">
            {(Object.keys(SCENES) as SceneId[]).map((id) => (
              <button
                key={id}
                type="button"
                className={`scene-button ${scene === id ? "is-selected" : ""}`}
                aria-pressed={scene === id}
                onClick={() => onSceneChange(id)}
              >
                {SCENES[id].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

interface HardwareBarProps {
  view: View;
  recording: boolean;
  sdConfirmOpen: boolean;
  onMenu: () => void;
  onRecord: () => void;
}

function HardwareBar({ view, recording, sdConfirmOpen, onMenu, onRecord }: HardwareBarProps) {
  const recDisabled = sdConfirmOpen;

  return (
    <div className="hardware-bar" aria-label="Simulated EOS M physical controls">
      <div className="hardware-group">
        <button
          type="button"
          className="hardkey"
          onClick={onMenu}
        >
          <span className="hardkey-name">MENU</span>
          <span className="hardkey-sub">
            {view === "settings" ? "Back to record page" : "Open settings"}
          </span>
        </button>
      </div>
      <button
        type="button"
        className={`hardkey hardkey--rec ${recording ? "is-recording" : ""}`}
        onClick={onRecord}
        disabled={recDisabled}
        aria-pressed={recording}
      >
        <span className="hardkey-rec-dot" />
        <span className="hardkey-name">{recording ? "STOP" : "REC"}</span>
        <span className="hardkey-sub">{recording ? "End clip" : "Start raw"}</span>
      </button>
    </div>
  );
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [scene, setScene] = useState<SceneId>("forest");
  // The capture view reconstructs what the camera currently shows.  The older
  // BMPCC-style concept remains available from the MODE switch.
  const [workspace, setWorkspace] = useState<WorkspaceMode>("video");
  const [compare, setCompare] = useState(true);
  const [referenceId, setReferenceId] = useState<BmpccReferenceId>("hud-shutter");
  // The record page is the home. Settings is one tap away through the gear.
  const [view, setView] = useState<View>("record");
  const [tab, setTab] = useState<TabId>("record");
  const [activeField, setActiveField] = useState<RecordField | null>(null);
  const [overlaySheetOpen, setOverlaySheetOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [vuSize, setVuSize] = useState<VuMeterSize>("standard");
  const [batteryPercent, setBatteryPercent] = useState(58);
  const [vuMode, setVuMode] = useState<"auto" | "full">("auto");
  const [vuHot, setVuHot] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [sdConfirmOpen, setSdConfirmOpen] = useState(false);
  const [scale, setScale] = useState(1.25);

  const stageRef = useRef<HTMLDivElement>(null);
  const startedAtRef = useRef(0);

  const preset = CAPTURE_PRESETS.find((item) => item.id === settings.capturePreset) ?? CAPTURE_PRESETS[0];
  const showCompare = workspace === "concept" && compare;
  const isMenuStudy = workspace === "menu";

  useLayoutEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const measure = () => {
      const width = node.clientWidth;
      if (width > 0) setScale(width / 720);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      setElapsedMs(performance.now() - startedAtRef.current);
    }, 83);
    return () => window.clearInterval(id);
  }, [recording]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const toggleRecording = useCallback(() => {
    if (sdConfirmOpen) return;

    if (recording) {
      setRecording(false);
      setElapsedMs(0);
      return;
    }

    // The record page stays visible; the clip itself is owned by ML.
    setView("record");
    setActiveField(null);
    setOverlaySheetOpen(false);
    startedAtRef.current = performance.now();
    setElapsedMs(0);
    setRecording(true);
  }, [recording, sdConfirmOpen]);

  const toggleMenu = useCallback(() => {
    if (sdConfirmOpen) {
      setSdConfirmOpen(false);
      return;
    }

    setActiveField(null);
    setOverlaySheetOpen(false);
    setView((current) => (current === "settings" ? "record" : "settings"));
  }, [sdConfirmOpen]);

  const openSettings = useCallback(() => {
    setActiveField(null);
    setOverlaySheetOpen(false);
    setView("settings");
  }, []);

  const selectField = useCallback((field: RecordField) => {
    setOverlaySheetOpen(false);
    setActiveField(field);
  }, []);

  const openOverlaySheet = useCallback(() => {
    setActiveField(null);
    setOverlaySheetOpen(true);
  }, []);

  const requestSdFrequency = useCallback(
    (frequency: Settings["sdFrequency"]) => {
      if (recording || frequency === settings.sdFrequency) return;
      if (frequency === "160") {
        setSdConfirmOpen(true);
        return;
      }
      updateSettings({ sdFrequency: "160", sdRestartRequired: true });
    },
    [recording, settings.sdFrequency, updateSettings],
  );

  const confirmSdOverclock = useCallback(() => {
    updateSettings({ sdFrequency: "160", sdRestartRequired: true });
    setSdConfirmOpen(false);
  }, [updateSettings]);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setSdConfirmOpen(false);
  }, []);

  // Safety valve: never leave the settings layer on the camera indefinitely.
  // Any settings interaction resets this effect's timer.
  useEffect(() => {
    if (view !== "settings" || sdConfirmOpen || settings.menuAutoExit === "Off") return;
    const ms = settings.menuAutoExit === "30 sec" ? 30000 : 60000;
    const id = window.setTimeout(() => setView("record"), ms);
    return () => window.clearTimeout(id);
  }, [sdConfirmOpen, settings, tab, view]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target !== null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      const onControl = target?.closest("button, a, input, select, textarea") !== null;

      if (workspace === "capture") {
        if (event.key === " " && !onControl) {
          event.preventDefault();
          toggleRecording();
        }
        return;
      }
      if (workspace === "camera") return;
      if (workspace === "menu") return;
      if (workspace === "video") return;

      if (event.key === "Escape") {
        if (sdConfirmOpen) setSdConfirmOpen(false);
        else if (overlaySheetOpen) setOverlaySheetOpen(false);
        else if (activeField) setActiveField(null);
        else if (view === "settings") setView("record");
        return;
      }

      if (typing) return;

      if (event.key.toLowerCase() === "m" && !sdConfirmOpen) {
        event.preventDefault();
        toggleMenu();
        return;
      }
      if (event.key === " " && !onControl && !sdConfirmOpen) {
        event.preventDefault();
        toggleRecording();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [workspace, activeField, overlaySheetOpen, sdConfirmOpen, toggleMenu, toggleRecording, view]);

  return (
    <div
      className={`prototype-page ${showCompare ? "is-compare" : ""} ${
        isMenuStudy ? "is-menu-study" : ""
      }`}
    >
      <PrototypeHeader
        scene={scene}
        onSceneChange={setScene}
        compare={compare}
        onCompareChange={setCompare}
        workspace={workspace}
        onWorkspaceChange={setWorkspace}
      />

      <main className={`prototype-main ${showCompare ? "is-compare" : ""}`}>
        <div className={`stage-area ${showCompare ? "is-compare" : ""}`}>
        {isMenuStudy ? <MenuModeStudy /> : null}
        {showCompare ? (
          <BmpccReference
            referenceId={referenceId}
            onReferenceChange={setReferenceId}
            scale={scale}
          />
        ) : null}
        <div className="camera-frame" style={isMenuStudy ? { display: "none" } : undefined}>
          <div className="screen-caption">
            <span className="screen-caption-label">
              <span className="screen-caption-dot" aria-hidden="true" />
              {workspace === "video"
                ? "VIDEO MENU · CAMERA LAYOUT"
                : workspace === "camera"
                  ? "CAMERA DIRECT · ML QUICK HUD"
                  : workspace === "capture"
                  ? "ML HUD · SCREENSHOT RECONSTRUCTION"
                  : view === "record"
                    ? "RECORD PAGE"
                    : "VIDEO SETTINGS"}
            </span>
            <span className="screen-caption-note">
              {workspace === "video" ? (
                "D-pad ↑↓ moves the cursor · Enter opens/applies · Esc backs out · mouse also works."
              ) : workspace === "camera" ? (
                "Click a rail cell or A again to close · gear opens pages"
              ) : workspace === "capture" ? (
                recording
                  ? "ML HUD reconstruction · recording · orange VU meters"
                  : "ML HUD reconstruction · idle · orange VU meters"
              ) : view === "record" ? (
                recording ? (
                  <>
                    <span className="caption-rec-dot" aria-hidden="true" />
                    Simulated clip · {timecode(elapsedMs, settings.fps)}
                  </>
                ) : overlaySheetOpen ? (
                  "Overlay controls open · tap an icon, switch or slider"
                ) : activeField ? (
                  "Picker open · tap a value to set it"
                ) : (
                  "Tap a value or overlay · gear opens Settings"
                )
              ) : (
                "Full-screen controls · backs out to the record page"
              )}
            </span>
          </div>

          <div
            className="screen-fit"
            ref={stageRef}
            style={{ height: `${480 * scale}px` }}
          >
            <div
              className="camera-screen"
              style={{ transform: `scale(${scale})` }}
              data-recording={workspace === "concept" && recording}
              data-view={workspace === "concept" ? view : workspace}
            >
              {workspace === "video" ? (
                <CameraVideoMenu scene={scene} />
              ) : workspace === "camera" ? (
                <CameraQuickHud scene={scene} />
              ) : workspace === "capture" ? (
                <MlNativeHud scene={scene} recording={recording} vuSize={vuSize} batteryPercent={batteryPercent} vuMode={vuMode} vuHot={vuHot} vectorscope={settings.vectorscope} onOpenSettings={() => setWorkspace("video")} />
              ) : view === "record" ? (
                <>
                  <LiveView
                    scene={scene}
                    settings={settings}
                    trayOpen={activeField !== null}
                    recording={recording}
                  />
                  <RecordHud
                    settings={settings}
                    preset={preset}
                    activeField={activeField}
                    recording={recording}
                    overlaySheetOpen={overlaySheetOpen}
                    elapsedMs={elapsedMs}
                    onSelectField={selectField}
                    onOpenOverlaySheet={openOverlaySheet}
                    onOpenSettings={openSettings}
                  />
                  {activeField ? (
                    <RecordPicker
                      field={activeField}
                      settings={settings}
                      preset={preset}
                      onChange={updateSettings}
                      onClose={() => setActiveField(null)}
                    />
                  ) : null}
                  {overlaySheetOpen ? (
                    <OverlaySheet
                      settings={settings}
                      onChange={updateSettings}
                      onClose={() => setOverlaySheetOpen(false)}
                    />
                  ) : null}
                </>
              ) : (
                <Dashboard
                  tab={tab}
                  onTabChange={setTab}
                  settings={settings}
                  onUpdate={updateSettings}
                  recording={recording}
                  elapsedMs={elapsedMs}
                  preset={preset}
                  onExit={() => setView("record")}
                  sdConfirmOpen={sdConfirmOpen}
                  onRequestSdFrequency={requestSdFrequency}
                  onCancelSd={() => setSdConfirmOpen(false)}
                  onConfirmSd={confirmSdOverclock}
                  onReset={resetSettings}
                />
              )}
            </div>
          </div>

          {workspace === "capture" ? (
            <div className="mlc-state-bar" aria-label="Camera capture state">
              <span className="mlc-state-label">CAMERA STATE</span>
              <div className="scene-buttons">
                <button
                  type="button"
                  className={`scene-button ${!recording ? "is-selected" : ""}`}
                  aria-pressed={!recording}
                  onClick={() => {
                    if (recording) toggleRecording();
                  }}
                >
                  IDLE · PHOTO 01
                </button>
                <button
                  type="button"
                  className={`scene-button ${recording ? "is-selected" : ""}`}
                  aria-pressed={recording}
                  onClick={() => {
                    if (!recording) toggleRecording();
                  }}
                >
                  RECORDING · PHOTO 02
                </button>
              </div>
              <span className="mlc-state-label">VU SIZE</span>
              <div className="scene-buttons" role="group" aria-label="Audio VU meter size">
                {(["compact", "standard", "large"] as VuMeterSize[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`scene-button ${vuSize === size ? "is-selected" : ""}`}
                    aria-pressed={vuSize === size}
                    onClick={() => setVuSize(size)}
                  >
                    {size === "compact" ? "S" : size === "standard" ? "M" : "L"}
                  </button>
                ))}
              </div>
              <div className="scene-buttons" role="group" aria-label="Audio VU display mode">
                {(["auto", "full"] as const).map((mode) => (
                  <button key={mode} type="button" className={`scene-button ${vuMode === mode ? "is-selected" : ""}`} aria-pressed={vuMode === mode} onClick={() => setVuMode(mode)}>
                    VU {mode === "auto" ? "RED ONLY" : "FULL"}
                  </button>
                ))}
              </div>
              <div className="scene-buttons" role="group" aria-label="Audio level preview">
                <button type="button" className={`scene-button ${!vuHot ? "is-selected" : ""}`} aria-pressed={!vuHot} onClick={() => setVuHot(false)}>QUIET</button>
                <button type="button" className={`scene-button ${vuHot ? "is-selected" : ""}`} aria-pressed={vuHot} onClick={() => setVuHot(true)}>RED ZONE</button>
              </div>
              <span className="mlc-state-label">ML OVERLAY</span>
              <div className="scene-buttons" role="group" aria-label="Vectorscope preview">
                <button
                  type="button"
                  className={`scene-button ${settings.vectorscope ? "is-selected" : ""}`}
                  aria-pressed={settings.vectorscope}
                  onClick={() => updateSettings({ vectorscope: !settings.vectorscope })}
                >
                  VECTORSCOPE
                </button>
              </div>
              <span className="mlc-state-label">BATT</span>
              <div className="scene-buttons" role="group" aria-label="Battery charge preview">
                {[58, 20, 8].map((percent) => (
                  <button
                    key={percent}
                    type="button"
                    className={`scene-button ${batteryPercent === percent ? "is-selected" : ""}`}
                    aria-pressed={batteryPercent === percent}
                    onClick={() => setBatteryPercent(percent)}
                  >
                    {percent}%
                  </button>
                ))}
              </div>
            </div>
          ) : workspace === "concept" ? (
            <HardwareBar
              view={view}
              recording={recording}
              sdConfirmOpen={sdConfirmOpen}
              onMenu={toggleMenu}
              onRecord={toggleRecording}
            />
          ) : null}
        </div>
        </div>

        <div className="review-hints" aria-label="Prototype keyboard shortcuts">
          {workspace === "video" ? (
            <>
              <span className="review-hint-group">
                <kbd>↑ ↓</kbd> Move D-pad cursor
              </span>
              <span className="review-hint-group">
                <kbd>← →</kbd> Change page
              </span>
              <span className="review-hint-group">
                <kbd>Enter</kbd> Open / apply
              </span>
              <span className="review-hint-group">
                <kbd>Esc</kbd> Back out
              </span>
              <span className="review-note">
                Background + green indicator follow one D-pad cursor · mouse also works
              </span>
            </>
          ) : isMenuStudy ? (
            <>
              <span className="review-hint-group">
                <kbd>↑ ↓</kbd> Camera menu D-pad cursor
              </span>
              <span className="review-hint-group">
                <kbd>Enter</kbd> Open / apply
              </span>
              <span className="review-hint-group">
                <kbd>Esc</kbd> Back out
              </span>
              <span className="review-note">
                Left: ML RAW video · right: current Camera VIDEO MENU · both at 720 × 480
              </span>
            </>
          ) : workspace === "camera" ? (
            <>
              <span className="review-hint-group">
                <kbd>Click</kbd> Rail field or gear
              </span>
              <span className="review-hint-group">
                <kbd>A</kbd> Assistance panel
              </span>
              <span className="review-hint-group">
                <kbd>Esc</kbd> Close sheet / page
              </span>
              <span className="review-note">
                Cinema-camera-inspired ML HUD · orange marks the active setting · no histogram or spotmeter by default
              </span>
            </>
          ) : workspace === "capture" ? (
            <>
              <span className="review-hint-group">
                <kbd>Space</kbd> Switch camera state
              </span>
              <span className="review-hint-group">
                <kbd>Click</kbd> Open a card editor
              </span>
              <span className="review-note">
                Reconstructed from your ML HUD screenshot · 720 × 480 · orange VU meters
              </span>
            </>
          ) : (
            <>
              <span className="review-hint-group">
                <kbd>M</kbd> Settings
              </span>
              <span className="review-hint-group">
                <kbd>Space</kbd> Record
              </span>
              <span className="review-hint-group">
                <kbd>Esc</kbd> Close picker / back
              </span>
              <span className="review-note">
                {showCompare
                  ? "BMPCC reference is static · the EOS M prototype on the right is interactive"
                  : "Click a record value → tap a value to set it"}
              </span>
            </>
          )}
        </div>
      </main>

      <footer className="page-foot">
        <span>EOS M Video OS study</span>
        <span>
          {workspace === "capture"
            ? "ML native HUD reconstruction · screenshot reference · orange VU"
            : workspace === "camera"
              ? "Cinema-camera-inspired ML LiveView HUD · clickable quick settings"
              : workspace === "video"
                ? "70D video-only ML menu · camera-style regular MENU layout · orange brand"
                : isMenuStudy
                  ? "70D RAW video menu study · current simplified menu vs Camera accordion"
                  : "BMPCC-style record page · settings on demand"}
        </span>
      </footer>
    </div>
  );
}
