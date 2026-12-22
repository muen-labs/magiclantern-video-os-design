import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Camera,
  ChevronDown,
  Monitor,
  Star,
  Sun,
  Video,
  Volume2,
  X,
} from "lucide-react";
import forest from "../assets/forest.jpg";
import { CameraVideoMenu } from "./CameraVideoMenu";

/* ------------------------------------------------------------------ */
/* 70D RAW Video menu comparison                                       */
/* Left: behaviour of the installed lvgl_ui menu.                      */
/* Right: proposed R5C-shaped "mode → aspect → frame rate" picker.     */
/* ------------------------------------------------------------------ */

type StudyAspect = "16:9" | "3:2" | "4:3";
type StudyFps = 24 | 25 | 30 | 60;

const STUDY_ASPECTS: StudyAspect[] = ["16:9", "3:2", "4:3"];
const STUDY_FPS: StudyFps[] = [24, 25, 30, 60];

// These are the conservative presets we are happy to call stable on a
// 70D with SD overclock and 14-bit lossless. 60p is only the 720p
// line-skipped readout and has no 4:3 / 3:2 option.
const STUDY_RESOLUTIONS: Record<
  StudyAspect,
  Partial<Record<StudyFps, readonly [number, number]>>
> = {
  "16:9": {
    24: [1832, 1024],
    25: [1832, 1024],
    30: [1600, 900],
    60: [1832, 616],
  },
  "3:2": {
    24: [1832, 1221],
    25: [1832, 1221],
    30: [1600, 1067],
  },
  "4:3": {
    24: [1620, 1215],
    25: [1620, 1215],
    30: [1600, 1200],
  },
};

const CURRENT_WIDTHS = [640, 960, 1280, 1600, 1920, 2240, 2560, 2880, 3072, 3520, 4096, 5796];
const CURRENT_ASPECTS = [
  "5:1",
  "4:1",
  "3:1",
  "2.67:1",
  "2.50:1",
  "2.39:1",
  "2.35:1",
  "2.20:1",
  "2:1",
  "1.85:1",
  "16:9",
  "5:3",
  "3:2",
  "4:3",
  "1.2:1",
  "1.175:1",
  "1:1",
  "1:2",
];
const CURRENT_DATA = [
  "14-bit",
  "12-bit",
  "10-bit",
  "14-bit lossless",
  "12-bit lossless",
  "11...8-bit lossless",
];
const CURRENT_PREVIEW = ["Auto", "Real-time", "Framing", "Frozen LV"];
const CURRENT_PRE_RECORD = ["OFF", "1 second", "2 seconds", "3 seconds", "4 seconds", "5 seconds", "6 seconds", "7 seconds", "8 seconds", "9 seconds", "10 seconds"];
const CURRENT_TRIGGERS = ["OFF", "Half-shutter: start/pause", "Half-shutter: hold", "Half-shutter: pre only"];

const MAX_CURRENT_WIDTH = 1832;
const MAX_CURRENT_HEIGHT = 1221;

function currentHeight(width: number, aspect: string) {
  const [rawNum, rawDen] = aspect.split(":");
  const num = Number(rawNum);
  const den = Number(rawDen);
  if (!Number.isFinite(num) || !Number.isFinite(den) || num === 0) return width;
  return Math.round((width * den) / num);
}

function ScreenFit({ children }: { children: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const measure = () => setScale(host.clientWidth / 720);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mms-screen-fit" ref={hostRef} style={{ height: `${480 * scale}px` }}>
      <div className="mms-screen" style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

type CurrentPickerId = "resolution" | "aspect" | "data" | "preview" | "prerecord" | "trigger";

function visibleChoices(total: number, selected: number, limit = 9) {
  if (total <= limit) return { first: 0, shown: total };
  const first = Math.max(0, Math.min(selected - Math.floor(limit / 2), total - limit));
  return { first, shown: limit };
}

function CurrentMenu() {
  const [selectedRow, setSelectedRow] = useState(0);
  const [picker, setPicker] = useState<CurrentPickerId | null>(null);
  const [resIndex, setResIndex] = useState(4); // 1920 preset + -88 fine tune
  const [width, setWidth] = useState(1832);
  const [aspectIndex, setAspectIndex] = useState(12); // 3:2
  const [dataIndex, setDataIndex] = useState(3); // 14-bit lossless
  const [previewIndex, setPreviewIndex] = useState(0); // Auto
  const [preRecordIndex, setPreRecordIndex] = useState(0);
  const [triggerIndex, setTriggerIndex] = useState(0);
  const [message, setMessage] = useState("");

  const aspect = CURRENT_ASPECTS[aspectIndex];
  const height = currentHeight(width, aspect);
  // ML mlv_lite.c calc_crop_factor(): 70D sensor_crop=162 (1.62x APS-C),
  // 5472 sensor pixels / 3x3 sampling, divided by the chosen raw width.
  const cropFactor = Math.floor((162 * Math.floor(5472 / 3)) / width);
  const cropReadout =
    width <= MAX_CURRENT_WIDTH && height <= MAX_CURRENT_HEIGHT
      ? `${Math.floor(cropFactor / 100)}.${String(cropFactor % 100).padStart(2, "0")}x`
      : "";

  const rows: Array<{
    id: string;
    name: string;
    value: string;
    rinfo?: string;
    picker?: CurrentPickerId;
    on: boolean;
    help: string;
  }> = [
    {
      id: "resolution",
      name: "Resolution",
      value: `${width}x${height}`,
      rinfo: cropReadout,
      picker: "resolution",
      on: true,
      help: "Choose the raw frame width; then fine-tune with LEFT/RIGHT.",
    },
    {
      id: "aspect",
      name: "Aspect ratio",
      value: aspect,
      picker: "aspect",
      on: true,
      help: "Frame shape. The height follows the selected width.",
    },
    {
      id: "data",
      name: "Data format",
      value: CURRENT_DATA[dataIndex],
      picker: "data",
      on: true,
      help: "14-bit lossless is compressed, but keeps all 14 bits.",
    },
    {
      id: "preview",
      name: "Preview",
      value: CURRENT_PREVIEW[previewIndex],
      picker: "preview",
      on: true,
      help: "Auto lets ML choose; Framing is correct but slow.",
    },
    {
      id: "prerecord",
      name: "Pre-record",
      value: CURRENT_PRE_RECORD[preRecordIndex],
      picker: "prerecord",
      on: preRecordIndex > 0,
      help: "Pre-records up to 10 seconds into memory, discarding old frames.",
    },
    {
      id: "trigger",
      name: "Rec trigger",
      value: CURRENT_TRIGGERS[triggerIndex],
      picker: "trigger",
      on: triggerIndex > 0,
      help: "Start, pause or stop with a half-shutter press.",
    },
    {
      id: "playback",
      name: "Playback",
      value: "",
      on: false,
      help: "Play back the last raw video clip.",
    },
    {
      id: "advanced",
      name: "Advanced...",
      value: "",
      on: false,
      help: "Digital dolly, H.264 proxy, Card warm-up, Use SRM memory, Small hacks, Show graph, Sync beep, Show EDMAC.",
    },
  ];

  const active = rows[Math.min(selectedRow, rows.length - 1)];
  const currentWarning =
    width > MAX_CURRENT_WIDTH
      ? `Not possible in current video mode (max ${MAX_CURRENT_WIDTH}).`
      : height > MAX_CURRENT_HEIGHT
        ? `Max vertical resolution: ${MAX_CURRENT_HEIGHT}.`
        : "";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPicker(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const chooseRow = (index: number) => {
    setSelectedRow(index);
    const row = rows[index];
    setMessage("");
    if (row?.picker) {
      setPicker((current) => (current === row.picker ? null : (row.picker ?? null)));
      return;
    }
    setPicker(null);
  };

  const chooseOption = (index: number) => {
    if (picker === "resolution") {
      setResIndex(index);
      setWidth(CURRENT_WIDTHS[index]);
    } else if (picker === "aspect") {
      setAspectIndex(index);
    } else if (picker === "data") {
      setDataIndex(index);
    } else if (picker === "preview") {
      setPreviewIndex(index);
    } else if (picker === "prerecord") {
      setPreRecordIndex(index);
    } else if (picker === "trigger") {
      setTriggerIndex(index);
    }
    setPicker(null);
  };

  let pickerItems: string[] = [];
  let pickerIndex = 0;
  if (picker === "resolution") {
    pickerItems = CURRENT_WIDTHS.map(String);
    pickerIndex = resIndex;
  } else if (picker === "aspect") {
    pickerItems = CURRENT_ASPECTS;
    pickerIndex = aspectIndex;
  } else if (picker === "data") {
    pickerItems = CURRENT_DATA;
    pickerIndex = dataIndex;
  } else if (picker === "preview") {
    pickerItems = CURRENT_PREVIEW;
    pickerIndex = previewIndex;
  } else if (picker === "prerecord") {
    pickerItems = CURRENT_PRE_RECORD;
    pickerIndex = preRecordIndex;
  } else if (picker === "trigger") {
    pickerItems = CURRENT_TRIGGERS;
    pickerIndex = triggerIndex;
  }
  const pickerTotal = pickerItems.length;
  const pickerDense = picker === "prerecord";
  const pickerItemH = pickerDense ? 28 : 32;
  const { first: pickerFirst, shown: pickerShown } = visibleChoices(
    pickerTotal,
    pickerIndex,
    pickerDense ? 11 : 9,
  );
  const selectedRowIndex = Math.min(selectedRow, 7);
  const pickerHeight = pickerShown * pickerItemH + 10;
  const pickerTop = Math.max(2, Math.min(52 + selectedRowIndex * 39 + 3, 347 - 2 - pickerHeight));

  return (
    <div className="mms-screen mms-current">
      <div className="mms-topbar">
        <h3>RAW video</h3>
        <span className="mms-close" aria-hidden="true">
          ×
        </span>
      </div>

      <div className="mms-current-body" onClick={() => setPicker(null)}>
        <div className="mms-current-rows">
          {rows.slice(0, 8).map((row, index) => (
            <button
              key={row.id}
              type="button"
              className={`mms-current-row ${selectedRow === index ? "is-selected" : ""}`}
              onClick={(event) => {
                event.stopPropagation();
                chooseRow(index);
              }}
            >
              <span className={`mms-indicator ${row.on ? "is-on" : ""}`} aria-hidden="true" />
              <span className="mms-current-name">{row.name}</span>
              <span className="mms-current-value">{row.value}</span>
              {row.rinfo ? <span className="mms-current-rinfo">{row.rinfo}</span> : null}
            </button>
          ))}
        </div>

        {picker ? (
          <div
            className="mms-pick"
            role="listbox"
            aria-label={`${active.name} choices`}
            style={{ top: `${pickerTop}px`, height: `${pickerHeight}px` }}
            onClick={(event) => event.stopPropagation()}
          >
            {pickerItems.slice(pickerFirst, pickerFirst + pickerShown).map((item, offset) => {
              const index = pickerFirst + offset;
              return (
                <button
                  key={item}
                  type="button"
                  role="option"
                  aria-selected={index === pickerIndex}
                  className={`mms-pick-item ${index === pickerIndex ? "is-selected" : ""}`}
                  style={pickerDense ? { height: `${pickerItemH}px`, fontSize: "17px" } : undefined}
                  onClick={() => chooseOption(index)}
                >
                  {item}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="mms-current-bottom" aria-live="polite">
        <span>{active.help}</span>
        {message ? <span className="mms-current-message">{message}</span> : null}
        {currentWarning ? <span className="mms-current-warning">{currentWarning}</span> : null}
      </div>
    </div>
  );
}

function ModeIcon({ variant }: { variant: "wide" | "crop" }) {
  if (variant === "crop") {
    return (
      <svg viewBox="0 0 32 24" width="30" height="22" aria-hidden="true">
        <rect x="1" y="1" width="30" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <rect x="9" y="5" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M9 5L3 1M23 19l6 4" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 24" width="30" height="22" aria-hidden="true">
      <rect x="1" y="1" width="30" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4 4h24v16H4z" fill="currentColor" opacity="0.18" />
    </svg>
  );
}

type CameraFieldId =
  | "sensor"
  | "aspect"
  | "fps"
  | "quality"
  | "preview"
  | "preRecord"
  | "recTrigger";

type CameraPage = "record" | "options";

const CAMERA_PAGE_FIELDS: Record<CameraPage, CameraFieldId[]> = {
  record: ["sensor", "aspect", "fps", "quality"],
  options: ["preview", "preRecord", "recTrigger"],
};

const CAMERA_QUALITY_CHOICES = [
  "14-bit lossless",
  "12-bit lossless",
  "12-bit",
  "14-bit",
];

const CAMERA_FIELD_LABEL: Record<CameraFieldId, string> = {
  sensor: "Sensor Mode",
  aspect: "Frame",
  fps: "Frame Rate",
  quality: "Quality",
  preview: "Preview",
  preRecord: "Pre-record",
  recTrigger: "Rec trigger",
};

const CAMERA_FIELD_HELP: Record<CameraFieldId, string> = {
  sensor: "FULL WIDTH is 3×3. 1×3 is anamorphic; 1:1 CROP is not verified in this build.",
  aspect: "Choose the recorded frame shape. 60p is 16:9 only.",
  fps: "60p uses the line-skipped 720p readout: 1832 × 616.",
  quality: "14-bit lossless is recommended. Lower bit rates save space.",
  preview: "Real-time is the fast preview. Framing is slower but accurate.",
  preRecord: "Keep up to 10 seconds of frames in memory before pressing REC.",
  recTrigger: "Use the shutter button to start, pause or pre-record a clip.",
};

interface CameraOption {
  value: string;
  label: string;
  detail?: string;
  locked?: boolean;
}

function CameraAccordionMenu() {
  const [sensorMode, setSensorMode] = useState<"full" | "crop">("full");
  const [aspect, setAspect] = useState<StudyAspect>("3:2");
  const [fps, setFps] = useState<StudyFps>(24);
  const [quality, setQuality] = useState(CAMERA_QUALITY_CHOICES[0]);
  const [preview, setPreview] = useState("Real-time");
  const [preRecord, setPreRecord] = useState("OFF");
  const [recTrigger, setRecTrigger] = useState("OFF");
  const [page, setPage] = useState<CameraPage>("record");
  const [focusRow, setFocusRow] = useState<CameraFieldId>("sensor");
  const [openRow, setOpenRow] = useState<CameraFieldId | null>("sensor");
  const [note, setNote] = useState("");

  const values: Record<CameraFieldId, string> = {
    sensor: sensorMode === "full" ? "FULL WIDTH" : "1:1 CROP · 3X",
    aspect,
    fps: `${fps}p`,
    quality,
    preview,
    preRecord,
    recTrigger,
  };

  const optionsFor = (field: CameraFieldId): CameraOption[] => {
    if (field === "sensor") {
      return [
        { value: "full", label: "FULL WIDTH", detail: "3×3 · standard video field of view" },
        {
          value: "crop",
          label: "1:1 CROP · 3X",
          detail: "not verified in this build",
          locked: true,
        },
        {
          value: "anamorphic",
          label: "1×3 ANAMORPHIC",
          detail: "read every line · bin 3 columns · needs crop_new",
          locked: true,
        },
      ];
    }
    if (field === "aspect") {
      return STUDY_ASPECTS.map((value) => ({ value, label: value }));
    }
    if (field === "fps") {
      return STUDY_FPS.map((value) => ({
        value: String(value),
        label: `${value}p`,
        locked: value === 60 && aspect !== "16:9",
      }));
    }
    if (field === "quality") {
      return CAMERA_QUALITY_CHOICES.map((value) => ({ value, label: value }));
    }
    if (field === "preview") {
      return CURRENT_PREVIEW.map((value) => ({
        value,
        label: value,
        detail: value === "Framing" ? "slow" : undefined,
      }));
    }
    if (field === "preRecord") {
      return CURRENT_PRE_RECORD.map((value) => ({ value, label: value }));
    }
    return CURRENT_TRIGGERS.map((value) => ({ value, label: value }));
  };

  const closeOpen = (field: CameraFieldId) => {
    setFocusRow(field);
    setOpenRow(null);
  };

  const chooseOption = (field: CameraFieldId, value: string) => {
    if (field === "sensor") {
      if (value === "crop") {
        setNote("1:1 CROP is not verified in this build. It needs the experimental crop_rec path.");
        return;
      }
      if (value === "anamorphic") {
        setNote("1×3 is anamorphic — read every line, bin 3 columns. Needs crop_new; not in this build.");
        return;
      }
      setSensorMode("full");
      closeOpen(field);
      setNote("");
      return;
    }
    if (field === "aspect") {
      setAspect(value as StudyAspect);
      if (fps === 60 && value !== "16:9") {
        setFps(24);
        setNote("60p is 16:9 only. Switched to 24p.");
      } else {
        setNote("");
      }
      closeOpen(field);
      return;
    }
    if (field === "fps") {
      if (value === "60" && aspect !== "16:9") {
        setNote("60p is only available as 16:9 line-skipped raw.");
        return;
      }
      setFps(Number(value) as StudyFps);
      closeOpen(field);
      setNote("");
      return;
    }
    if (field === "quality") {
      setQuality(value);
      closeOpen(field);
      setNote("");
      return;
    }
    if (field === "preview") {
      setPreview(value);
      closeOpen(field);
      setNote(value === "Framing" ? "Framing preview is correct but slow." : "");
      return;
    }
    if (field === "preRecord") {
      setPreRecord(value);
      closeOpen(field);
      setNote("");
      return;
    }
    setRecTrigger(value);
    closeOpen(field);
    setNote("");
  };

  const toggleRow = (field: CameraFieldId) => {
    setFocusRow(field);
    setOpenRow((current) => (current === field ? null : field));
    setNote("");
  };

  const changePage = (next: CameraPage) => {
    setPage(next);
    setOpenRow(null);
    setFocusRow(CAMERA_PAGE_FIELDS[next][0]);
    setNote("");
  };

  const columnsFor = (field: CameraFieldId) => {
    if (field === "fps") return 4;
    if (field === "preRecord") return 6;
    if (field === "aspect") return 3;
    if (field === "sensor") return 1;
    return 2;
  };

  const resolution = STUDY_RESOLUTIONS[aspect][fps];
  const fields = CAMERA_PAGE_FIELDS[page];
  const hint =
    note ||
    (openRow
      ? CAMERA_FIELD_HELP[openRow]
      : "Click a row with choices to expand it. Toggles, when present, change immediately.");

  const tabs: Array<{ label: string; icon: ReactNode; active?: boolean }> = [
    { label: "Camera setup", icon: <Camera size={18} strokeWidth={1.7} /> },
    { label: "Custom Picture", icon: <span className="mcam-cp-mark">CP</span> },
    {
      label: "Recording / Media Setup",
      icon: <Video size={21} strokeWidth={1.7} />,
      active: true,
    },
    { label: "Audio setup", icon: <Volume2 size={18} strokeWidth={1.7} /> },
    { label: "Monitoring setup", icon: <Monitor size={18} strokeWidth={1.7} /> },
    { label: "White balance", icon: <Sun size={18} strokeWidth={1.7} /> },
    { label: "My Menu", icon: <Star size={17} strokeWidth={1.7} /> },
  ];

  return (
    <div className="mms-screen mcam-screen">
      <div className="mcam-live" style={{ backgroundImage: `url(${forest})` }} aria-hidden="true" />
      <div className="mcam-scrim" aria-hidden="true" />

      <div className="mcam-tabs" aria-label="camera-style regular MENU tabs">
        {tabs.map((item) => (
          <span
            key={item.label}
            className={`mcam-tab ${item.active ? "is-active" : ""}`}
            title={item.label}
          >
            {item.icon}
          </span>
        ))}
        <span className="mcam-x" aria-hidden="true">
          <X size={22} strokeWidth={1.6} />
        </span>
      </div>

      <div className="mcam-pagebar">
        <div className="mcam-pages" role="tablist" aria-label="Recording / Media Setup pages">
          {(Object.keys(CAMERA_PAGE_FIELDS) as CameraPage[]).map((item, index) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={page === item}
              className={`mcam-page ${page === item ? "is-active" : ""}`}
              onClick={() => changePage(item)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <span className="mcam-page-title">Recording / Media Setup</span>
      </div>

      <div className="mcam-list">
        {fields.map((field) => {
          const isOpen = openRow === field;
          const isFocus = focusRow === field;
          return (
            <div className="mcam-field" key={field}>
              <button
                type="button"
                className={`mcam-row ${isFocus ? "is-focused" : ""} ${
                  isOpen ? "is-open" : ""
                }`}
                aria-expanded={isOpen}
                onClick={() => toggleRow(field)}
              >
                <span className="mcam-row-label">{CAMERA_FIELD_LABEL[field]}</span>
                <span className="mcam-row-value">{values[field]}</span>
                <ChevronDown
                  className={`mcam-row-chevron ${isOpen ? "is-flipped" : ""}`}
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </button>

              {isOpen ? (
                <div className="mcam-accordion">
                  <div
                    className={`mcam-options ${field === "sensor" ? "mcam-options--sensor" : ""} ${
                      field === "preRecord" ? "mcam-options--dense" : ""
                    }`}
                    style={{
                      gridTemplateColumns: `repeat(${columnsFor(field)}, minmax(0, 1fr))`,
                    }}
                  >
                    {optionsFor(field).map((option) => {
                      const selected = values[field] === option.value;
                      const extraClass = field === "sensor" ? option.value : "";
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          aria-disabled={option.locked || undefined}
                          className={`mcam-option ${extraClass ? `mcam-option--${extraClass}` : ""} ${
                            selected ? "is-selected" : ""
                          } ${option.locked ? "is-locked" : ""}`}
                          onClick={() => chooseOption(field, option.value)}
                        >
                          <span className="mcam-option-main">
                            <span className="mcam-option-label">{option.label}</span>
                            {option.detail ? (
                              <span className="mcam-option-detail">{option.detail}</span>
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mcam-bottom" aria-live="polite">
        <span className={`mcam-hint ${note ? "is-warning" : ""}`}>{hint}</span>
        <span className="mcam-output">
          {resolution ? `${resolution[0]} × ${resolution[1]}` : "—"} · {fps}p
        </span>
      </div>
    </div>
  );
}

export function MenuModeStudy() {
  return (
    <section className="mms-study" aria-label="RAW video menu comparison">
      <div className="mms-grid">
        <article className="mms-panel">
          <header className="mms-panel-head">
            <div>
              <span className="mms-kicker">ML — CURRENT</span>
              <h2>RAW video</h2>
            </div>
            <p>
              12 widths · 18 aspect ratios · 6 data formats. Values are picked first;
              compatibility is discovered afterwards.
            </p>
          </header>
          <div className="mms-device">
            <ScreenFit>
              <CurrentMenu />
            </ScreenFit>
          </div>
          <p className="mms-foot">Click Resolution, Aspect, Data format, Preview, Pre-record or Rec trigger to open its picker. Card Spanning is hidden on the single-slot 70D; Digital dolly is under Advanced.</p>
        </article>

        <article className="mms-panel">
          <header className="mms-panel-head">
            <div>
              <span className="mms-kicker">CAMERA — VIDEO MENU</span>
              <h2>Camera menu</h2>
            </div>
            <p>
              Current VIDEO MENU build. Use ↑↓ for the D-pad cursor, Enter to
              open/apply and Esc to back out; the mouse works too.
            </p>
          </header>
          <div className="mms-device mms-device--proposed">
            <ScreenFit>
              <CameraVideoMenu scene="forest" />
            </ScreenFit>
          </div>
          <p className="mms-foot">Left: recreation of ML’s installed RAW Video settings. Right: the current Camera VIDEO MENU. Toggle rows flip immediately; the active option’s green bar and highlight follow one D-pad cursor.</p>
        </article>
      </div>
    </section>
  );
}
