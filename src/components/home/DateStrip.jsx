import { useEffect } from "react";
import { dateStripDays } from "../../Data";
import { addDaysIso, dateParts, daysBetween, todayIso } from "../../utils";
import Icon from "../common/Icon";

/*
 * DateStrip — "sort by date" bar (inspired by the Pathé cinema app):
 *   [All dates] [<] [Today] [Tomorrow] [MON 30 NOV] [TUE 01 DEC] ... [>] [Calendar]
 * Days without any event are dimmed but still clickable. Each day shows how many events it has.
 *  events    the upcoming events (to count events per day)
 *  value     "all" or the chosen day "2026-11-30"
 *  onChange  called with "all" or a day
 * The arrows scroll the row; the Calendar button opens the browser date picker.
 */
function DateStrip({ events, value, onChange }) {
  const today = todayIso();

  /* The strip goes from today to the last event (at least dateStripDays days, at most 90). */
  const lastDate = events.reduce((last, e) => (e.date > last ? e.date : last), today);
  const length = Math.min(90, Math.max(dateStripDays, daysBetween(today, lastDate) + 1));
  const days = [];
  for (let i = 0; i < length; i++) days.push(addDaysIso(today, i));

  /* A day picked in the calendar that is after the end of the strip. */
  const outside = value !== "all" && !days.includes(value);

  const countOn = (day) => events.filter((e) => e.date === day).length;

  /* When a day is chosen (also from the calendar), slide the strip so it is visible. */
  useEffect(() => {
    if (value === "all") return;
    const tile = document.getElementById("day-" + value);
    if (tile) tile.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [value]);

  const scroll = (direction) => {
    const track = document.getElementById("date-strip-track");
    if (track) track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="date-strip" role="group" aria-label="Choose a date">
      <button
        type="button"
        className={value === "all" ? "date-tile date-side selected" : "date-tile date-side"}
        onClick={() => onChange("all")}
      >
        <Icon name="sliders" size={18}></Icon>
        <span>All dates</span>
      </button>

      <button type="button" className="date-arrow" onClick={() => scroll(-1)} aria-label="Earlier dates">
        <Icon name="chevronLeft" size={16}></Icon>
      </button>

      <div className="date-track" id="date-strip-track">
        {days.map((day, index) => {
          const count = countOn(day);
          const parts = dateParts(day);
          let className = "date-tile";
          if (day === value) className += " selected";
          if (count === 0) className += " empty";
          return (
            <button
              key={day}
              id={"day-" + day}
              type="button"
              className={className}
              onClick={() => onChange(day === value ? "all" : day)}
              aria-pressed={day === value}
              aria-label={day + ": " + count + " events"}
            >
              {index === 0 && <span className="date-word">Today</span>}
              {index === 1 && <span className="date-word">Tomorrow</span>}
              {index > 1 && (
                <>
                  <span className="date-weekday">{parts.weekday}.</span>
                  <span className="date-day">{parts.day}</span>
                  <span className="date-month">{parts.month}.</span>
                </>
              )}
              {count > 0 && <span className="date-count">{count}</span>}
            </button>
          );
        })}
      </div>

      <button type="button" className="date-arrow" onClick={() => scroll(1)} aria-label="Later dates">
        <Icon name="chevronRight" size={16}></Icon>
      </button>

      <label className={outside ? "date-tile date-side date-calendar selected" : "date-tile date-side date-calendar"}>
        <Icon name="calendar" size={18}></Icon>
        <span>{outside ? dateParts(value).day + " " + dateParts(value).month : "Calendar"}</span>
        <input
          type="date"
          min={today}
          value={value === "all" ? "" : value}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker();
            } catch {
              /* old browsers: the normal date input opens instead */
            }
          }}
          onChange={(e) => onChange(e.target.value || "all")}
          aria-label="Pick a date in the calendar"
        />
      </label>
    </div>
  );
}

export default DateStrip;
