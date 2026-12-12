"""python demo.py: prints the recommendations of every attendee, read from your Atlas database."""
from yallawin_ai import db
from yallawin_ai.recommend import recommend_for_user, similar_events


def show(results):
    for pick in results:
        event = db.get_event(pick["eventId"])
        print(f"  {pick['score']:>5}  {event['title']:<32} {event['category']:<10} {pick['reason']}")


def main():
    for user in db.list_users(role="user"):
        interests = ", ".join(user.get("interests") or []) or "none"
        print(f"Picked for {user['firstName']} (interests: {interests})")
        show(recommend_for_user(user["_id"]))
        print()

    upcoming = db.list_events(status="published", starts_after=db.now(), limit=1)
    if upcoming:
        print(f'You might also like (from "{upcoming[0]["title"]}")')
        show(similar_events(upcoming[0]["_id"]))
    db.close()


if __name__ == "__main__":
    main()
