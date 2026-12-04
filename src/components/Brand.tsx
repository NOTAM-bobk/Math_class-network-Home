import { Link } from "react-router-dom";

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="mathclass games home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" focusable="false">
          <path d="M5 3.2 12.4 8 5 12.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-word">
        mathclass<span className="brand-suffix">games</span>
      </span>
    </Link>
  );
}
