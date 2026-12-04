import { Link } from "react-router-dom";

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="mathclass games home — unblocked hub">
      <img className="brand-mark" src="/favicon.svg?v=4" alt="" width={34} height={34} />
      <span className="brand-word">
        mathclass<span className="brand-suffix">games</span>
      </span>
    </Link>
  );
}
