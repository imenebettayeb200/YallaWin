import ForYouRow from "../components/home/ForYouRow";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  cityOf,
  eventCapacity,
  eventSold,
  eventStart,
  formatLongDate,
  isUpcoming,
  matchesSearch,
  minPrice,
  spotsLeft,
  toDate,
  todayIso,
} from "../utils";
import Background from "../components/layout/Background";
import Navbar from "../components/layout/Navbar";
import HomeHero from "../components/home/HomeHero";
import TopPicksCarousel from "../components/home/TopPicksCarousel";
import WeekendList from "../components/home/WeekendList";
import EventFilters from "../components/home/EventFilters";
import EventGrid from "../components/home/EventGrid";
import SearchInput from "../components/common/SearchInput";
import SearchSummary from "../components/home/SearchSummary";
import DateStrip from "../components/home/DateStrip";
import AnnouncementBar from "../components/home/AnnouncementBar";

const defaultFilters = {
  category: "all",
  freeOnly: false,
  city: "all",
  sort: "soon",
};

/* How to sort the list for each "Sort" option. */
function sortEvents(list, sort) {
  const copy = [...list];
  if (sort === "popular")
    return copy.sort((a, b) => eventSold(b) - eventSold(a));
  if (sort === "price-asc")
    return copy.sort((a, b) => minPrice(a) - minPrice(b));
  if (sort === "price-desc")
    return copy.sort((a, b) => minPrice(b) - minPrice(a));
  return copy.sort((a, b) => eventStart(a) - eventStart(b));
}

/*
 * Home — "/". Welcome title, top picks carousel, "This weekend" (phones),
 * and "All events" with search, category chips, Free, City and Sort.
 * "/?q=jazz" opens the page already searching for "jazz" (used by the navbar search on other pages).
 */
function Home({
  user,
  users,
  organizations,
  events,
  settings,
  onLogout,
  onToggleLike,
}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [filters, setFilters] = useState(defaultFilters);
  const [day, setDay] = useState("all"); /* date strip: "all" or "2026-11-30" */

  useEffect(() => {
    document.title = "Discover events · YallaWin";
    window.scrollTo(0, 0);
  }, []);

  /* "/?q=..." in the address: search for it and scroll down to the results. */
  useEffect(() => {
    const q = searchParams.get("q");
    if (q === null) return undefined;
    setSearch(q);
    const timer = setTimeout(() => {
      const section = document.getElementById("all-events");
      if (section)
        section.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => clearTimeout(timer);
  }, [searchParams]);

  const upcoming = events.filter(
    (e) => e.status === "published" && isUpcoming(e),
  );

  /* Top picks: events matching the user's interests first, then the most popular. */
  const interests = user ? user.interests : [];
  const topPicks = upcoming
    .filter((e) => spotsLeft(e) > 0)
    .sort((a, b) => {
      /* Events pinned by the admin come first. */
      if (Boolean(a.featured) !== Boolean(b.featured))
        return a.featured ? -1 : 1;
      const aLiked = interests.includes(a.category) ? 1 : 0;
      const bLiked = interests.includes(b.category) ? 1 : 0;
      if (aLiked !== bLiked) return bLiked - aLiked;
      return eventSold(b) / eventCapacity(b) - eventSold(a) / eventCapacity(a);
    })
    .slice(0, 5);

  /* "This weekend": events from today until next Sunday. */
  const today = toDate(todayIso());
  const sunday = new Date(today);
  sunday.setDate(today.getDate() + ((7 - today.getDay()) % 7) + 1);
  const weekend = sortEvents(upcoming, "soon")
    .filter((e) => eventStart(e) < sunday)
    .slice(0, 6);

  /* City dropdown: every city that has an event. */
  const cityNames = [];
  upcoming.forEach((e) => {
    const city = cityOf(e.venue);
    if (city && !cityNames.includes(city)) cityNames.push(city);
  });
  const cities = [
    { key: "all", label: "All cities" },
    ...cityNames.sort().map((city) => ({ key: city, label: city })),
  ];

  const filtered = sortEvents(
    upcoming.filter((e) => {
      if (day !== "all" && e.date !== day) return false;
      if (filters.category !== "all" && e.category !== filters.category)
        return false;
      if (filters.freeOnly && minPrice(e) !== 0) return false;
      if (filters.city !== "all" && cityOf(e.venue) !== filters.city)
        return false;
      return matchesSearch(e, search);
    }),
    filters.sort,
  );

  /* Empties the search box and removes "?q=" from the address. */
  const clearSearch = () => {
    setSearch("");
    if (searchParams.get("q") !== null) setSearchParams({}, { replace: true });
  };

  /* Visitors must sign in before liking an event. */
  const like = (eventId) => {
    if (!user) navigate("/login");
    else onToggleLike(eventId);
  };

  return (
    <div className="home-page">
      <Background></Background>
      <Navbar
        user={user}
        events={events}
        onLogout={onLogout}
        search={search}
        onSearch={setSearch}
      ></Navbar>

      <AnnouncementBar settings={settings}></AnnouncementBar>

      <HomeHero user={user} liveCount={upcoming.length}>
        <TopPicksCarousel
          events={topPicks}
          organizations={organizations}
          users={users}
        ></TopPicksCarousel>
      </HomeHero>

      <WeekendList events={weekend}></WeekendList>
      <ForYouRow user={user} events={events} onToggleLike={like}></ForYouRow>

      <section className="all-events" id="all-events">
        <h2>
          {day === "all"
            ? "All events"
            : "Events on " + formatLongDate(day).replace(/ \d{4}$/, "")}
        </h2>
        <DateStrip events={upcoming} value={day} onChange={setDay}></DateStrip>
        <SearchInput
          className="search-input home-mobile-search"
          placeholder="Search events, places, artists"
          value={search}
          onChange={setSearch}
        ></SearchInput>
        <EventFilters
          filters={filters}
          onChange={setFilters}
          cities={cities}
        ></EventFilters>
        {search.trim() && (
          <SearchSummary
            text={search.trim()}
            count={filtered.length}
            onClear={clearSearch}
          ></SearchSummary>
        )}
        <EventGrid
          events={filtered}
          likes={user ? user.likes : []}
          onToggleLike={like}
          emptyTitle={
            search.trim()
              ? "Nothing matches “" + search.trim() + "”"
              : day !== "all"
                ? "No events on this day"
                : "No events found"
          }
          emptyText={
            search.trim()
              ? "Check the spelling, or try a city, a category or an artist."
              : day !== "all"
                ? "Pick another day in the strip, or choose All dates."
                : ""
          }
        ></EventGrid>
      </section>
    </div>
  );
}

export default Home;
