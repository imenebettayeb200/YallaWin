import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchResultsLimit } from "../../Data";
import {
  cityOf,
  eventStart,
  formatShortDate,
  formatTime,
  isUpcoming,
  matchesSearch,
  minPrice,
  searchScore,
} from "../../utils";
import Icon from "../common/Icon";
import EventThumb from "../common/EventThumb";

/*
 * NavSearch — the "Search events" box of the top bar, on every attendee page.
 *  - typing shows the best matching upcoming events in a small list under the box
 *  - ↑ ↓ choose a result, Enter opens it (or shows all results on the home page), Esc closes
 *  - press "/" anywhere on the page to jump into the search box
 * events = all events. value / onChange are optional: the home page gives them so the
 * "All events" grid is filtered while you type.
 */
function NavSearch({ events, value, onChange }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(value || "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  /* The home page can change the text too (link "?q=jazz", "Clear search" button). */
  useEffect(() => {
    if (value !== undefined) setQuery(value);
  }, [value]);

  /* Shortcut: "/" focuses the search box (except when you are already typing somewhere). */
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        const input = document.getElementById("nav-search-input");
        if (input) input.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const text = query.trim();
  const matches = text
    ? events
        .filter((e) => e.status === "published" && isUpcoming(e) && matchesSearch(e, text))
        .sort((a, b) => searchScore(b, text) - searchScore(a, text) || eventStart(a) - eventStart(b))
    : [];
  const results = matches.slice(0, searchResultsLimit);

  const change = (newText) => {
    setQuery(newText);
    setOpen(true);
    setActive(-1);
    if (onChange) onChange(newText);
  };

  const openEvent = (event) => {
    setOpen(false);
    setQuery("");
    if (onChange) onChange("");
    navigate("/event/" + event.id);
  };

  /* Shows every result in the "All events" grid of the home page. */
  const showAll = () => {
    setOpen(false);
    navigate("/?q=" + encodeURIComponent(text));
  };

  const keyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive(Math.min(active + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(active - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && results[active]) openEvent(results[active]);
      else if (text) showAll();
    } else if (e.key === "Escape") {
      setOpen(false);
      e.currentTarget.blur();
    }
  };

  return (
    <div className="nav-search">
      <label className="home-search">
        <Icon name="search" size={15}></Icon>
        <input
          id="nav-search-input"
          type="search"
          placeholder="Search events"
          autoComplete="off"
          value={query}
          aria-label="Search events"
          aria-expanded={open && text !== ""}
          aria-controls="nav-search-results"
          onChange={(e) => change(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={keyDown}
        />
        {query ? (
          <button
            type="button"
            className="nav-search-clear"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => change("")}
          >
            <Icon name="x" size={12}></Icon>
          </button>
        ) : (
          <kbd className="nav-search-key" aria-hidden="true">
            /
          </kbd>
        )}
      </label>

      {open && text && (
        <div className="search-pop" id="nav-search-results" role="listbox">
          {results.length === 0 ? (
            <div className="search-empty">
              <p className="strong">No events match “{text}”</p>
              <p className="muted small">Try a city (Gammarth), a category (Music) or an artist.</p>
            </div>
          ) : (
            <>
              <p className="search-pop-label">EVENTS</p>
              {results.map((event, index) => {
                const price = minPrice(event);
                return (
                  <button
                    key={event.id}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={index === active ? "search-hit active" : "search-hit"}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => openEvent(event)}
                  >
                    <EventThumb event={event} size={42}></EventThumb>
                    <span className="search-hit-text">
                      <span className="search-hit-title">{event.title}</span>
                      <span className="search-hit-meta">
                        {formatShortDate(event.date)} · {formatTime(event.startTime)} · {cityOf(event.venue)}
                      </span>
                    </span>
                    <span className="search-hit-price">{price === 0 ? "Free" : price + " TND"}</span>
                  </button>
                );
              })}
              <button
                type="button"
                className="search-all"
                onMouseDown={(e) => e.preventDefault()}
                onClick={showAll}
              >
                See all {matches.length} {matches.length > 1 ? "results" : "result"}
                <Icon name="arrowRight" size={13}></Icon>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default NavSearch;
