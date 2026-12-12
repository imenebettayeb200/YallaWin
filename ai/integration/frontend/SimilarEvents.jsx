import { useEffect, useState } from "react";
import EventGrid from "../home/EventGrid";
import { fetchSimilarEvents } from "../../ai";
import { similarEventsLimit } from "../../Data";

/*
 * SimilarEvents — "You might also like" on the event page.
 * Asks the AI for events similar to this one. Until it answers, or if the AI server
 * is off, it shows the old list (same category first), given as "fallback".
 * State: aiEvents (null = no AI answer yet).
 */
function SimilarEvents({ event, events, fallback, user, onToggleLike }) {
  const [aiEvents, setAiEvents] = useState(null);

  useEffect(() => {
    let active = true;
    setAiEvents(null);
    fetchSimilarEvents(event.id, similarEventsLimit)
      .then((list) => {
        const found = list.map((pick) => events.find((e) => e.id === pick.eventId)).filter((e) => e);
        if (active && found.length > 0) setAiEvents(found);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [event.id]);

  return (
    <section className="detail-section">
      <h2>You might also like</h2>
      <EventGrid
        events={aiEvents || fallback}
        likes={user ? user.likes : []}
        onToggleLike={user ? onToggleLike : null}
        emptyTitle="No other events right now"
      ></EventGrid>
    </section>
  );
}

export default SimilarEvents;
