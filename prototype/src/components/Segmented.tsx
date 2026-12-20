import type { Option } from "../model";

interface SegmentedProps<T extends string | number> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  className = "",
}: SegmentedProps<T>) {
  return (
    <div
      className={`segmented ${className}`}
      role="group"
      aria-label={label}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            className={`segment ${selected ? "is-selected" : ""}`}
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            title={option.sublabel}
          >
            <span className="segment-label">{option.label}</span>
            {option.sublabel ? <span className="segment-sub">{option.sublabel}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
