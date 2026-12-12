import { useEffect, useState } from "react";
import EventCard from "./EventCard";
import { fetchRecommendations } from "../../ai";
import { recommendationsLimit } from "../../Data";

/*
 * ForYouRow — "Picked for you" on the home page: the AI's events for the signed-in user,
 * each with the reason under it ("Because you like Music").
 * Shows nothing when nobody is signed in, while loading, or if the AI server is off.
 * State: picks (what the AI returned), failed (AI server not reachable).
 */
function ForYouRow({ user, events, onToggleLike }) {
  const [picks, setPicks] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!user) {
      setPicks([]);
      return;
    }
    let active = true; /* ignore an old answer if the user changed meanwhile */
    fetchRecommendations(user.id, recommendationsLimit)
      .then((list) => {
        if (active) {
          setPicks(list);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [user ? user.id : null, user ? user.likes.length : 0]);

  /* The AI sends ids; the full events are already in the app. */
  const cards = picks
    .map((pick) => ({ pick: pick, event: events.find((e) => e.id === pick.eventId) }))
    .filter((item) => item.event);

  if (!user || failed || cards.length === 0) return null;

  return (
    <section className="for-you" id="for-you">
      <h2>Picked for you</h2>
      <div className="ev-grid">
        {cards.map((item) => (
          <div key={item.event.id} className="for-you-item">
            <EventCard
              event={item.event}
              liked={user.likes.includes(item.event.id)}
              onToggleLike={onToggleLike}
            ></EventCard>
            <p className="for-you-reason">{item.pick.reason}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ForYouRow;
