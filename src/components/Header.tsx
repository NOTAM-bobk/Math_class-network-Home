import type { RefObject } from "react";
import { Link } from "react-router-dom";
import { formatCount, GAME_COUNT } from "../data/games";
import { Brand } from "./Brand";

export type SearchBinding = {
  value: string;
  onChange: (value: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
};

type HeaderProps = {
  /** The library passes a live search field; other pages get a way back. */
  search?: SearchBinding;
};

export function Header({ search }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Brand />

        {search ? (
          <form className="search" role="search" onSubmit={(event) => event.preventDefault()}>
            <svg
              className="search-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.4 4.4" />
            </svg>

            <label className="sr-only" htmlFor="game-search">
              Search games
            </label>
            <input
              ref={search.inputRef}
              id="game-search"
              className="search-input"
              type="search"
              placeholder={`Search ${formatCount(GAME_COUNT)} games`}
              value={search.value}
              onChange={(event) => search.onChange(event.target.value)}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
            />

            {search.value ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => search.onChange("")}
                aria-label="Clear search"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            ) : (
              <kbd className="search-kbd" aria-hidden="true">
                /
              </kbd>
            )}
          </form>
        ) : (
          <Link className="topbar-back" to="/">
            Browse the library
          </Link>
        )}

        {search ? <span className="topbar-count">{formatCount(GAME_COUNT)} games</span> : null}
      </div>
    </header>
  );
}
