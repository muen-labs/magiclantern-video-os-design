interface ToggleCardProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  sublabel?: string;
  disabled?: boolean;
  className?: string;
}

export function ToggleCard({
  label,
  checked,
  onChange,
  sublabel,
  disabled = false,
  className = "",
}: ToggleCardProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`toggle-card ${checked ? "is-on" : ""} ${className}`}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-copy">
        <span className="toggle-label">{label}</span>
        {sublabel ? <span className="toggle-sub">{sublabel}</span> : null}
      </span>
      <span className="toggle-control">
        <span className="toggle-state">{checked ? "ON" : "OFF"}</span>
        <span className="toggle-track" aria-hidden="true">
          <span className="toggle-thumb" />
        </span>
      </span>
    </button>
  );
}
