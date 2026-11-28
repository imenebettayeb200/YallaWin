import { eventImage, generateCover, imageFocus } from "../../utils";

/*
 * EventThumb — small square picture of an event (tables, lists, search results).
 * If the photo link is broken, it switches to the colourful generated cover.
 */
function EventThumb({ event, size }) {
  const width = size || 40;
  const fallback = generateCover(event.category, event.title);

  const showFallback = (e) => {
    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
  };

  return (
    <img
      className="event-thumb"
      src={eventImage(event)}
      alt=""
      loading="lazy"
      onError={showFallback}
      style={{ width: width, height: width, objectPosition: "center " + imageFocus(event) + "%" }}
    />
  );
}

export default EventThumb;
