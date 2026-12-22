import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { CloudSun, LampCeiling, Lightbulb, Settings, Sun } from "lucide-react";
import { SCENES } from "./LiveView";
import type { SceneId } from "../model";

type FieldId = "wb" | "iris" | "iso" | "shutter";
type AssistId =
  | "peaking"
  | "zebra"
  | "waveform"
  | "falseColor"
  | "magicZoom"
  | "guides"
  | "histogram";

interface CameraQuickHudProps {
  scene: SceneId;
}

const WB_MODES = [
  { id: "AWB", label: "Auto white balance" },
  { id: "DAY", label: "Daylight" },
  { id: "SHADE", label: "Shade" },
  { id: "TUNG", label: "Tungsten" },
  { id: "FLUOR", label: "Fluorescent" },
  { id: "K", label: "Kelvin" },
];

const WB_PRESET_KELVIN: Record<string, number> = {
  AWB: 5600,
  DAY: 5200,
  SHADE: 7000,
  TUNG: 3200,
  FLUOR: 4200,
};

const IRIS_VALUES = ["1.4", "2", "2.8", "4", "5.6", "8", "11", "16"];
const ISO_VALUES = ["100", "200", "400", "800", "1600", "3200", "6400", "12800"];
const SHUTTER_VALUES = ["45.00°", "90.00°", "180.00°", "270.00°", "360.00°"];

const ASSISTS: Array<{ id: AssistId; label: string }> = [
  { id: "peaking", label: "FOCUS PEAKING" },
  { id: "zebra", label: "ZEBRA" },
  { id: "waveform", label: "WAVEFORM" },
  { id: "falseColor", label: "FALSE COLOR" },
  { id: "magicZoom", label: "MAGIC ZOOM" },
  { id: "guides", label: "GUIDES" },
  { id: "histogram", label: "HISTOGRAM" },
];

interface PageField {
  id: string;
  label: string;
  options: string[];
}

const PAGES: Array<{ title: string; fields: PageField[] }> = [
  {
    title: "FORMAT",
    fields: [
      {
        id: "resolution",
        label: "RESOLUTION",
        options: ["HD 1080p", "HD 720p", "SD 480p"],
      },
      { id: "aspect", label: "ASPECT", options: ["16:9", "3:2", "4:3", "2.39:1"] },
      {
        id: "fps",
        label: "FRAME RATE",
        options: ["23.976", "24.000", "25.000", "29.970", "50.000", "59.940"],
      },
      {
        id: "format",
        label: "FORMAT",
        options: ["RAW 14-bit lossless", "RAW 12-bit", "H.264"],
      },
    ],
  },
  {
    title: "AUDIO",
    fields: [
      {
        id: "input",
        label: "INPUT",
        options: ["Internal stereo", "External mic", "Line in"],
      },
      { id: "gain", label: "GAIN", options: ["-12 dB", "-6 dB", "0 dB", "+6 dB", "+12 dB"] },
      { id: "agc", label: "AGC", options: ["OFF", "ON"] },
      { id: "wind", label: "WIND FILTER", options: ["OFF", "ON"] },
      { id: "rate", label: "SAMPLE RATE", options: ["48 kHz", "44.1 kHz"] },
      { id: "limiter", label: "LIMITER", options: ["OFF", "ON"] },
    ],
  },
  {
    title: "MEDIA",
    fields: [
      { id: "card", label: "CARD", options: ["SD"] },
      { id: "space", label: "FREE SPACE", options: ["236.8 GB"] },
      { id: "prefix", label: "CLIP PREFIX", options: ["MVI", "IMG"] },
      { id: "sdFreq", label: "SD FREQUENCY", options: ["Standard", "160 MHz"] },
    ],
  },
];

const INITIAL_PAGE_VALUES: Record<string, string> = Object.fromEntries(
  PAGES.flatMap((page) => page.fields.map((field) => [field.id, field.options[0]])),
);

function WbModeIcon({ mode, size = 18 }: { mode: string; size?: number }) {
  if (mode === "AWB" || mode === "K") {
    return <span className="mlq-mode-badge">{mode}</span>;
  }
  if (mode === "DAY") return <Sun size={size} strokeWidth={1.9} aria-hidden="true" />;
  if (mode === "SHADE") return <CloudSun size={size} strokeWidth={1.9} aria-hidden="true" />;
  if (mode === "TUNG") return <Lightbulb size={size} strokeWidth={1.9} aria-hidden="true" />;
  return <LampCeiling size={size} strokeWidth={1.9} aria-hidden="true" />;
}

// Camera's assistance glyph: a visible waveform/frame stack.  Drawn inline so
// it survives at the 720px HUD size without importing another icon font.
function AssistGlyph() {
  return (
    <svg
      className="mlq-assist-glyph"
      viewBox="0 0 36 28"
      width="34"
      height="27"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M4 2h11v2H6v8H4zM8 7h10v2H8zM15 2h2v8h-2z" fill="currentColor" stroke="none" />
      <path d="M5 3l8 7M9 3l8 7M13 3l6 5" opacity="0.72" />
      <rect x="10" y="9" width="24" height="17" fill="#07090b" />
      <path d="M13 22l4-5 3 3 4-6 4 5 3-2" />
      <path d="M12 23h20" opacity="0.5" />
    </svg>
  );
}

// Camera sizes values to their cell rather than setting one fixed size for every
// readout.  Measure the real rendered width so "ISO 12800" and "F2.8" each get
// the largest size that fits, without guessing from character count.
function FitValue({
  children,
  signature,
  max = 36,
  min = 20,
  wrapWidth = 110,
}: {
  children: ReactNode;
  signature: string;
  max?: number;
  min?: number;
  wrapWidth?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const fit = () => {
      element.style.fontSize = `${max}px`;
      let size = max;
      const range = document.createRange();
      range.selectNodeContents(element);
      let contentWidth = range.getBoundingClientRect().width;
      while (size > min && contentWidth > wrapWidth) {
        size -= 0.5;
        element.style.fontSize = `${size}px`;
        range.selectNodeContents(element);
        contentWidth = range.getBoundingClientRect().width;
      }
    };

    fit();
    let lastWidth = element.clientWidth;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width === undefined || Math.abs(width - lastWidth) < 0.1) return;
      lastWidth = width;
      fit();
    });
    observer.observe(element);

    const fonts = document.fonts;
    const onFontsLoaded = () => fit();
    fonts?.addEventListener("loadingdone", onFontsLoaded);
    void fonts?.ready.then(() => fit());
    return () => {
      observer.disconnect();
      fonts?.removeEventListener("loadingdone", onFontsLoaded);
    };
  }, [max, min, signature, wrapWidth]);

  return (
    <span ref={ref} className="mlq-cell-value">
      {children}
    </span>
  );
}

export function CameraQuickHud({ scene }: CameraQuickHudProps) {
  const [field, setField] = useState<FieldId | null>(null);
  const [assistOpen, setAssistOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pagePicker, setPagePicker] = useState<PageField | null>(null);
  const [wbMode, setWbMode] = useState("K");
  const [kelvin, setKelvin] = useState(6500);
  const [iris, setIris] = useState("2.8");
  const [iso, setIso] = useState("12800");
  const [shutter, setShutter] = useState("180.00°");
  const [pageValues, setPageValues] = useState(INITIAL_PAGE_VALUES);
  const [assists, setAssists] = useState<Record<AssistId, boolean>>({
    peaking: false,
    zebra: false,
    waveform: false,
    falseColor: false,
    magicZoom: false,
    guides: false,
    histogram: false,
  });
  const dragStart = useRef<number | null>(null);

  const wbValue = `${kelvin}K`;
  const fieldValues: Record<FieldId, string> = {
    wb: wbValue,
    iris: `F${iris}`,
    iso,
    shutter,
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (pagePicker) setPagePicker(null);
      else if (pagesOpen) setPagesOpen(false);
      else if (assistOpen) setAssistOpen(false);
      else setField(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [assistOpen, field, pagePicker, pagesOpen]);

  const toggleAssist = (id: AssistId) => {
    setAssists((current) => ({ ...current, [id]: !current[id] }));
  };

  const chooseField = (id: FieldId) => {
    setAssistOpen(false);
    setField((current) => (current === id ? null : id));
  };

  const openPages = () => {
    setField(null);
    setAssistOpen(false);
    setPagePicker(null);
    setPagesOpen(true);
  };

  const changePage = (direction: number) => {
    setPagePicker(null);
    setPageIndex((current) => Math.max(0, Math.min(PAGES.length - 1, current + direction)));
  };

  const selectPageOption = (option: string) => {
    if (!pagePicker) return;
    setPageValues((current) => ({ ...current, [pagePicker.id]: option }));
    setPagePicker(null);
  };

  const closeOverlays = () => {
    if (!pagesOpen) {
      setField(null);
      setAssistOpen(false);
    }
  };

  return (
    <div className="mlq-screen" onClick={closeOverlays}>
      <div
        className="mlq-view"
        style={{ backgroundImage: `url(${SCENES[scene].src})` }}
        aria-hidden="true"
      />
      {assists.guides ? <div className="mlq-guides" aria-hidden="true" /> : null}

      {assists.histogram ? (
        <div className="mlq-histogram" aria-hidden="true">
          <span style={{ height: "38%" }} />
          <span style={{ height: "62%" }} />
          <span style={{ height: "92%" }} />
          <span style={{ height: "74%" }} />
          <span style={{ height: "84%" }} />
          <span style={{ height: "63%" }} />
          <span style={{ height: "49%" }} />
          <span style={{ height: "37%" }} />
          <span style={{ height: "24%" }} />
          <span style={{ height: "15%" }} />
        </div>
      ) : null}

      {field ? (
        <div
          className={`mlq-field-sheet ${field === "wb" ? "is-wb" : ""}`}
          role="dialog"
          aria-label={`${field} quick setting`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mlq-sheet-head">
            <span className="mlq-sheet-current">{fieldValues[field]}</span>
          </div>

          {field === "wb" ? (
            <>
              <div className="mlq-options mlq-options--wb">
                {WB_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    className={`mlq-option ${wbMode === mode.id ? "is-selected" : ""}`}
                    aria-label={mode.label}
                    title={mode.label}
                    onClick={() => {
                      setWbMode(mode.id);
                      if (mode.id !== "K") setKelvin(WB_PRESET_KELVIN[mode.id]);
                    }}
                  >
                    <WbModeIcon mode={mode.id} size={23} />
                  </button>
                ))}
              </div>
              <label className="mlq-slider-row">
                <span className="mlq-slider-bound">3200</span>
                <input
                  type="range"
                  min="3200"
                  max="10000"
                  step="100"
                  value={kelvin}
                  aria-label="White balance Kelvin"
                  disabled={wbMode !== "K"}
                  style={
                    {
                      "--mlq-progress": `${((kelvin - 3200) / (10000 - 3200)) * 100}%`,
                    } as CSSProperties
                  }
                  onChange={(event) => {
                    setWbMode("K");
                    setKelvin(Number(event.target.value));
                  }}
                />
                <span className="mlq-slider-bound">10000</span>
                <span className="mlq-slider-value">{kelvin}K</span>
              </label>
            </>
          ) : null}

          {field === "iris" ? (
            <div className="mlq-options">
              {IRIS_VALUES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`mlq-option ${iris === value ? "is-selected" : ""}`}
                  onClick={() => setIris(value)}
                >
                  f/{value}
                </button>
              ))}
            </div>
          ) : null}

          {field === "iso" ? (
            <div className="mlq-options">
              {ISO_VALUES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`mlq-option ${iso === value ? "is-selected" : ""}`}
                  onClick={() => setIso(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          ) : null}

          {field === "shutter" ? (
            <div className="mlq-options">
              {SHUTTER_VALUES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`mlq-option ${shutter === value ? "is-selected" : ""}`}
                  onClick={() => setShutter(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {assistOpen ? (
        <div
          className="mlq-assist-sheet"
          role="dialog"
          aria-label="Assistance functions"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mlq-sheet-head">
            <span className="mlq-sheet-title">ASSISTANCE</span>
          </div>
          <div className="mlq-assist-grid">
            {ASSISTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mlq-assist ${assists[item.id] ? "is-on" : ""}`}
                aria-pressed={assists[item.id]}
                onClick={() => toggleAssist(item.id)}
              >
                <span>{item.label}</span>
                <span className="mlq-switch" aria-hidden="true">
                  <i />
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div
        className="mlq-rail"
        role="toolbar"
        aria-label="LiveView quick settings"
        onClick={(event) => event.stopPropagation()}
      >
        {(
          [
            ["wb", wbValue],
            ["iris", `F${iris}`],
            ["iso", iso],
            ["shutter", shutter],
          ] as Array<[FieldId, string]>
        ).map(([id, value]) => (
          <button
            key={id}
            type="button"
            className={`mlq-cell ${field === id ? "is-active" : ""}`}
            aria-pressed={field === id}
            aria-label={
              id === "wb"
                ? `White balance ${value}`
                : id === "iso"
                  ? `ISO ${value}`
                  : `${id} ${value}`
            }
            onClick={() => chooseField(id)}
          >
            <FitValue signature={id === "wb" ? `${wbMode}:${wbValue}` : value}>
              {id === "wb" ? <WbModeIcon mode={wbMode} /> : null}
              {id === "iso" ? <small className="mlq-iso-prefix">ISO</small> : null}
              <span>{value}</span>
            </FitValue>
          </button>
        ))}
        <button
          type="button"
          className={`mlq-cell mlq-cell--assist ${assistOpen ? "is-active" : ""}`}
          aria-pressed={assistOpen}
          aria-label="Assistance functions"
          onClick={() => {
            setField(null);
            setAssistOpen((current) => !current);
          }}
        >
          <span className="mlq-cell-value">
            <AssistGlyph />
          </span>
        </button>
        <button
          type="button"
          className="mlq-cell mlq-settings-tab"
          aria-label="Open video pages"
          title="Video pages"
          onClick={(event) => {
            event.stopPropagation();
            openPages();
          }}
        >
          <span className="mlq-cell-value">
            <Settings size={28} strokeWidth={1.8} aria-hidden="true" />
          </span>
        </button>
      </div>

      {pagesOpen ? (
        <div
          className="mlq-pages"
          role="dialog"
          aria-label="Video pages"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mlq-pages-head">
            <button
              type="button"
              className="mlq-close"
              aria-label={pagePicker ? "Back to video pages" : "Close video pages"}
              onClick={() => {
                if (pagePicker) setPagePicker(null);
                else setPagesOpen(false);
              }}
            >
              {pagePicker ? "‹" : "×"}
            </button>
            <span className="mlq-pages-title">
              {pagePicker ? pagePicker.label : PAGES[pageIndex].title}
            </span>
            {pagePicker ? null : (
              <div className="mlq-page-dots" role="tablist" aria-label="Pages">
                {PAGES.map((page, index) => (
                  <button
                    key={page.title}
                    type="button"
                    role="tab"
                    aria-selected={pageIndex === index}
                    aria-label={page.title}
                    className={pageIndex === index ? "is-selected" : ""}
                    onClick={() => {
                      setPagePicker(null);
                      setPageIndex(index);
                    }}
                  >
                    <i />
                  </button>
                ))}
              </div>
            )}
          </div>

          {pagePicker ? (
            <div className="mlq-picker-list">
              {pagePicker.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`mlq-picker-option ${
                    pageValues[pagePicker.id] === option ? "is-selected" : ""
                  }`}
                  onClick={() => selectPageOption(option)}
                >
                  <span>{option}</span>
                  {pageValues[pagePicker.id] === option ? <b>✓</b> : null}
                </button>
              ))}
            </div>
          ) : (
            <div
              className="mlq-page-grid"
              onPointerDown={(event) => {
                dragStart.current = event.clientX;
              }}
              onPointerUp={(event) => {
                if (dragStart.current === null) return;
                const delta = event.clientX - dragStart.current;
                dragStart.current = null;
                if (Math.abs(delta) > 45) changePage(delta < 0 ? 1 : -1);
              }}
              onPointerCancel={() => {
                dragStart.current = null;
              }}
            >
              {PAGES[pageIndex].fields.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="mlq-page-field"
                  onClick={() => setPagePicker(item)}
                >
                  <span className="mlq-page-field-label">{item.label}</span>
                  <span className="mlq-page-field-value">{pageValues[item.id]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
