"""Points used by recommend.py. Change the numbers here to tune the recommendations."""

WEIGHTS = {
    "interest": 3,            # event category is in the user's interests
    "booked_category": 2,     # per past booking in the same category...
    "booked_category_max": 6, # ...up to this
    "loved_category": 2,      # same category as an event they rated 4 or 5
    "disliked_category": -3,  # same category as an event they rated 1 or 2
    "same_host": 2,           # same organization / host as an event they booked
    "same_artist": 2,         # an artist from the lineup of an event they booked
    "same_city": 1,           # same city as their past bookings
    "popularity_max": 2,      # tickets sold / capacity, times this
    "this_week": 1,           # starts within 7 days
    "liked": 4,               # the user saved (liked) this event
    "viewed": 1,              # the user opened this event's page before
    "similarity_max": 3,      # embedding similarity with the user's taste, times this
}
