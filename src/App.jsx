import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import * as Data from "./Data";
import {
  eventStatus,
  isValidEmail,
  makeCode,
  makeId,
  makeTicketNumber,
  passwordError,
  shortName,
  todayIso,
} from "./utils";
import { sendInteraction } from "./ai";
import * as api from "./api";
import Toast from "./components/common/Toast";
import DashboardLayout from "./components/layout/DashboardLayout";
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import Checkout from "./pages/Checkout";
import BookingConfirmed from "./pages/BookingConfirmed";
import GoingTo from "./pages/GoingTo";
import MyEvents from "./pages/MyEvents";
import HostEvent from "./pages/HostEvent";
import Profile from "./pages/Profile";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import TwoStepVerification from "./pages/auth/TwoStepVerification";
import OrgLogin from "./pages/org-auth/OrgLogin";
import OrgForgotPassword from "./pages/org-auth/OrgForgotPassword";
import ApplyOrganization from "./pages/org-auth/ApplyOrganization";
import ApplicationSubmitted from "./pages/org-auth/ApplicationSubmitted";
import Overview from "./pages/org/Overview";
import Events from "./pages/org/Events";
import CreateEvent from "./pages/org/CreateEvent";
import Reviews from "./pages/org/Reviews";
import Payouts from "./pages/org/Payouts";
import Settings from "./pages/org/Settings";
import OrgEventPage from "./pages/org/OrgEventPage";
import NotFound from "./pages/NotFound";
import AdminLayout from "./components/layout/AdminLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminOrganizations from "./pages/admin/AdminOrganizations";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminPayouts from "./pages/admin/AdminPayouts";
import AdminSettings from "./pages/admin/AdminSettings";

/*
 * App — the "brain" of YallaWin.
 *  - keeps ALL the data in useState (users, events, tickets, reviews...)
 *  - has every function that changes the data (book a ticket, post a review...)
 *  - gives the data and the functions to the pages with props
 *  - lists all the routes (pages) of the website
 *
 * The first values come from Data.js. A useEffect saves every change in the
 * browser (localStorage) so a refresh does not lose your bookings.
 *
 * Database: when the backend (folder /backend, http://localhost:8088) is running,
 * the lists are loaded from MongoDB (see api.js) and every function below also
 * sends its change to the API with send(). If the backend is not running,
 * nothing changes: the app works with the demo data of Data.js like before.
 */

const STORAGE_KEY = "yallawin-data-v3";

/* Reads what was saved in the browser the last time (or null). */
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}
const saved = loadSaved() || {};

/*
 * Events saved in the browser before photos were added have image: "".
 * They get the photo from Data.js once (events that already have
 * "imageFocus" were saved after the update, so we keep them as they are).
 */
/*
 * Users and organizations saved before the admin role existed: add the new demo
 * accounts (admin, Karim, Nour, Medina Beats) that are missing.
 */
function withNew(savedList, dataList) {
  const clean = savedList.filter(Boolean).map((item) => {
    /* Fields added in Data.js later (photo, bank...) are filled in, saved values win. */
    const original = dataList.find((d) => d.id === item.id);
    return original ? { ...original, ...item } : item;
  });
  const missing = dataList.filter(
    (item) => !clean.some((s) => s.id === item.id),
  );
  return [...clean, ...missing];
}

function withPhotos(savedEvents) {
  return savedEvents.map((event) => {
    if ("imageFocus" in event) return event;
    const original = Data.events.find((e) => e.id === event.id);
    return {
      ...event,
      image: event.image || (original ? original.image : ""),
      imageFocus: original ? original.imageFocus : 50,
    };
  });
}

function App() {
  /* ----------------------------- data ----------------------------- */
  const [users, setUsers] = useState(
    saved.users ? withNew(saved.users, Data.users) : Data.users,
  );
  const [organizations, setOrganizations] = useState(
    saved.organizations
      ? withNew(saved.organizations, Data.organizations)
      : Data.organizations,
  );
  const [events, setEvents] = useState(
    saved.events ? withPhotos(saved.events) : Data.events,
  );
  const [tickets, setTickets] = useState(saved.tickets || Data.tickets);
  const [reviews, setReviews] = useState(saved.reviews || Data.reviews);
  const [payouts, setPayouts] = useState(
    saved.payouts ? withNew(saved.payouts, Data.payouts) : Data.payouts,
  );
  /* Admin: settings of the whole website + the log of admin actions. */
  const [settings, setSettings] = useState(saved.settings || Data.siteSettings);
  const [activity, setActivity] = useState(
    saved.activity || Data.adminActivity,
  );
  const [currentUserId, setCurrentUserId] = useState(
    saved.currentUserId || null,
  );

  /* Sign-in waiting for the 6-digit code, and password reset in progress. */
  const [pendingLogin, setPendingLogin] = useState(null);
  const [resetRequest, setResetRequest] = useState(null);

  /* Small message at the bottom of the screen ("Review posted"...). */
  const [toast, setToast] = useState(null);

  /* true when the backend answered: the data comes from MongoDB. */
  const [online, setOnline] = useState(false);

  /* Save everything in the browser after each change. */
  useEffect(() => {
    const data = {
      users,
      organizations,
      events,
      tickets,
      reviews,
      payouts,
      settings,
      activity,
      currentUserId,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* Storage full (too many uploaded photos): the app keeps working, only this save is skipped. */
    }
  }, [
    users,
    organizations,
    events,
    tickets,
    reviews,
    payouts,
    settings,
    activity,
    currentUserId,
  ]);

  const user = users.find((u) => u.id === currentUserId) || null;
  const organization =
    user && user.orgId
      ? organizations.find((o) => o.id === user.orgId) || null
      : null;

  const showToast = (text, type) => {
    setToast({ text: text, type: type || "success", id: Date.now() });
  };

  /* ------------------------- database ------------------------- */

  /* Sends one change to the backend (only when it is running). request = () => api.something(...) */
  const send = (request) => {
    if (!online) return;
    request().catch((error) => {
      const msg =
        error.response && error.response.data && error.response.data.msg;
      showToast(msg || "Could not save to the server.", "error");
    });
  };

  /* Loads the data of the signed-in account: tickets, and everything for the admin. */
  const loadAccount = (userId) => {
    api
      .getUser(userId)
      .then((me) => {
        setUsers((list) => [...list.filter((u) => u.id !== me.id), me]);
        if (me.role === "admin") {
          api.getUsers().then(setUsers);
          api.getTickets().then(setTickets);
          api.getPayouts().then(setPayouts);
          return;
        }
        if (me.role === "org") api.getPayouts(me.orgId).then(setPayouts);
        /* My bookings + the sales of the events I host. */
        api.getEvents().then((allEvents) => {
          const hosted = allEvents.filter((e) =>
            me.role === "org" ? e.orgId === me.orgId : e.hostUserId === me.id,
          );
          const requests = hosted.map((e) => api.getEventTickets(e.id));
          if (me.role === "user") requests.push(api.getUserTickets(me.id));
          Promise.all(requests).then((lists) => {
            const all = lists.flat();
            setTickets(
              all.filter((t, i) => all.findIndex((x) => x.id === t.id) === i),
            );
          });
        });
      })
      .catch(() => {
        /* Token expired or account deleted: sign out. */
        api.saveToken(null);
        setCurrentUserId(null);
      });
  };

  /* Loads everything from MongoDB. If the backend is not running, Data.js stays. */
  const loadAll = () => {
    Promise.all([
      api.getEvents(),
      api.getOrganizations(),
      api.getReviews(),
      api.getSettings(),
    ])
      .then(([dbEvents, dbOrganizations, dbReviews, dbSettings]) => {
        setEvents(dbEvents);
        setOrganizations(dbOrganizations);
        setReviews(dbReviews);
        setSettings({ ...Data.siteSettings, ...dbSettings });
        setOnline(true);
        if (api.getToken() && currentUserId) {
          /* Still signed in: keep the account on screen while it reloads. */
          setUsers((list) => list.filter((u) => u.id === currentUserId));
          loadAccount(currentUserId);
        } else {
          setUsers([]);
          setTickets([]);
          setPayouts([]);
          setCurrentUserId(null);
        }
      })
      .catch(() => {
        /* Backend not running: keep the demo data. */
      });
  };

  useEffect(() => {
    loadAll();
  }, []);

  /* Saves the token and opens the session. */
  const finishLogin = (userId, token) => {
    if (token) {
      api.saveToken(token);
      loadAccount(userId);
    }
    setCurrentUserId(userId);
    setPendingLogin(null);
    showToast("Welcome back!");
  };

  /* Adds a line to the admin activity log (newest first, the 40 last ones are kept). */
  const logAction = (text, icon) => {
    const entry = {
      id: makeId("act"),
      icon: icon || "check",
      text: text,
      date: todayIso(),
    };
    setActivity((list) => [entry, ...list].slice(0, 40));
  };

  /* ------------------------- accounts ------------------------- */

  /* Step 1 of sign in with the demo data (backend not running). Returns an error or "". */
  const loginLocal = (identifier, password, asOrg) => {
    const value = identifier.trim().toLowerCase();
    let found = null;
    if (asOrg) {
      const org = organizations.find(
        (o) =>
          (o.organizationId || "").toLowerCase() === value ||
          o.contactEmail.toLowerCase() === value,
      );
      found = org ? users.find((u) => u.id === org.ownerId) : null;
      if (org && org.status === "pending") {
        return "Your application is still under review. We will email your OrganizationID once it is approved.";
      }
      if (org && org.status === "suspended")
        return "This organization is suspended. Contact support@yallawin.tn.";
      if (org && org.status === "rejected")
        return "This application was not approved. Contact support@yallawin.tn.";
      if (org && org.status === "deactivated")
        return "This organization was deactivated. Contact support@yallawin.tn to reopen it.";
    } else {
      found = users.find((u) => u.email === value);
    }
    if (!found || found.password !== password) {
      return asOrg
        ? "Incorrect OrganizationID or password."
        : "Incorrect email or password.";
    }
    if (found.status === "suspended")
      return "This account is suspended. Contact support@yallawin.tn.";
    /* Two-step verification switched off in the settings: sign in right away. */
    if (found.twoStep === false) {
      setCurrentUserId(found.id);
      setPendingLogin(null);
      showToast("Welcome back!");
      return "";
    }
    setPendingLogin({
      userId: found.id,
      email: found.email,
      role: found.role,
      code: makeCode(),
    });
    return "";
  };

  /* Step 1 of sign in. identifier = email (or OrganizationID when asOrg).
     Asks the backend (POST /api/signIn). Returns (a promise of) an error or "". */
  const login = async (identifier, password, asOrg) => {
    if (!online) return loginLocal(identifier, password, asOrg);
    const value = asOrg ? identifier.trim() : identifier.trim().toLowerCase();
    let result;
    try {
      result = await api.signIn(value, password);
    } catch (error) {
      if (!error.response)
        return "Cannot reach the server. Is the backend running?";
      if (error.response.status === 403)
        return "This account is suspended. Contact support@yallawin.tn.";
      return asOrg
        ? "Incorrect OrganizationID or password."
        : "Incorrect email or password.";
    }
    const found = result.user;
    if (asOrg) {
      const org = organizations.find((o) => o.id === found.orgId);
      if (!org) return "Incorrect OrganizationID or password.";
      if (org.status === "pending")
        return "Your application is still under review. We will email your OrganizationID once it is approved.";
      if (org.status === "suspended")
        return "This organization is suspended. Contact support@yallawin.tn.";
      if (org.status === "rejected")
        return "This application was not approved. Contact support@yallawin.tn.";
      if (org.status === "deactivated")
        return "This organization was deactivated. Contact support@yallawin.tn to reopen it.";
    }
    setUsers((list) => [...list.filter((u) => u.id !== found.id), found]);
    /* Two-step verification switched off in the settings: sign in right away. */
    if (found.twoStep === false) {
      finishLogin(found.id, result.token);
      return "";
    }
    setPendingLogin({
      userId: found.id,
      email: found.email,
      role: found.role,
      code: makeCode(),
      token: result.token,
    });
    return "";
  };

  /* Step 2 of sign in: check the 6-digit code. Returns an error or "". */
  const verifyCode = (code) => {
    if (!pendingLogin) return "Your sign-in expired. Please sign in again.";
    if (code !== pendingLogin.code)
      return "Incorrect code. Check the demo inbox and try again.";
    finishLogin(pendingLogin.userId, pendingLogin.token);
    return "";
  };

  const resendCode = () => {
    if (pendingLogin) setPendingLogin({ ...pendingLogin, code: makeCode() });
  };

  const cancelLogin = () => {
    setPendingLogin(null);
  };

  const logout = () => {
    api.saveToken(null);
    if (online) {
      setTickets([]);
      setPayouts([]);
    }
    setCurrentUserId(null);
    showToast("You are signed out.");
  };

  /* Creates an attendee account and signs in. Returns (a promise of) an error or "". */
  const register = (form) => {
    const email = form.email.trim().toLowerCase();
    if (users.some((u) => u.email === email))
      return "An account with this email already exists.";
    const newUser = {
      id: makeId("usr"),
      role: "user",
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: email,
      password: form.password,
      status: "active",
      phone: "",
      phoneVerified: false,
      interests: form.interests,
      likes: [],
      orgId: null,
      createdAt: todayIso(),
    };
    if (online) return registerOnline(newUser);
    setUsers([...users, newUser]);
    setCurrentUserId(newUser.id);
    showToast("Welcome to YallaWin, " + newUser.firstName + "!");
    return "";
  };

  /* Same as register, with the backend: POST /api/users then POST /api/signIn. */
  const registerOnline = async (newUser) => {
    try {
      await api.addUser(newUser);
      const result = await api.signIn(newUser.email, newUser.password);
      api.saveToken(result.token);
      setUsers((list) => [...list, result.user]);
      setTickets([]);
      setCurrentUserId(result.user.id);
      showToast("Welcome to YallaWin, " + newUser.firstName + "!");
      return "";
    } catch (error) {
      if (error.response && error.response.status === 400)
        return "An account with this email already exists.";
      return "Cannot reach the server. Is the backend running?";
    }
  };

  const updateUser = (userId, changes) => {
    setUsers(users.map((u) => (u.id === userId ? { ...u, ...changes } : u)));
    send(() => api.updateUser(userId, changes));
  };

  /* Returns an error or "". */
  const changePassword = (currentPassword, newPassword) => {
    if (!user) return "You are signed out.";
    if (user.password !== currentPassword)
      return "Current password is incorrect.";
    const problem = passwordError(newPassword);
    if (problem) return problem;
    updateUser(user.id, { password: newPassword });
    return "";
  };

  /* Forgot password, step 1. identifier = email or OrganizationID. Returns { error, email }. */
  const requestReset = (identifier) => {
    const value = identifier.trim().toLowerCase();
    let found = null;
    if (value.includes("@")) {
      if (!isValidEmail(value))
        return { error: "Enter a valid email address.", email: "" };
      found = users.find((u) => u.email === value);
    } else {
      if (!value)
        return {
          error: "Enter your OrganizationID or admin email.",
          email: "",
        };
      const org = organizations.find(
        (o) => (o.organizationId || "").toLowerCase() === value,
      );
      found = org ? users.find((u) => u.id === org.ownerId) : null;
    }
    if (!found) {
      setResetRequest(null);
      return { error: "", email: value.includes("@") ? value : "" };
    }
    setResetRequest({ userId: found.id, email: found.email, code: makeCode() });
    return { error: "", email: found.email };
  };

  const resendResetCode = () => {
    if (resetRequest) setResetRequest({ ...resetRequest, code: makeCode() });
  };

  /* Forgot password, step 2. Returns an error or "". */
  const confirmReset = (code, newPassword) => {
    if (!resetRequest) return "This code has expired. Ask for a new one.";
    if (code !== resetRequest.code) return "Incorrect code.";
    const problem = passwordError(newPassword);
    if (problem) return problem;
    updateUser(resetRequest.userId, { password: newPassword });
    setResetRequest(null);
    showToast("Password updated, you can sign in now.");
    return "";
  };

  /* -------------------------- events -------------------------- */

  /* Heart button: add or remove the event from the user's liked list. */
  const toggleLike = (eventId) => {
    if (!user) return;
    const liked = user.likes.includes(eventId);
    const likes = liked
      ? user.likes.filter((id) => id !== eventId)
      : [...user.likes, eventId];
    updateUser(user.id, { likes: likes });
    sendInteraction(user.id, liked ? "unlike" : "like", eventId);
  };

  /* Creates or updates an event. publish: true = visible on the home page. */
  const saveEvent = (event, publish) => {
    const exists = events.some((e) => e.id === event.id);
    const status =
      publish || event.status === "published" ? "published" : "draft";
    const clean = {
      ...event,
      title: event.title.trim(),
      description: event.description.trim(),
      venue: event.venue.trim(),
      address: event.address.trim(),
      image: (event.image || "").trim(),
      imageFocus: Number.isFinite(Number(event.imageFocus))
        ? Number(event.imageFocus)
        : 50,
      tiers: event.tiers.map((tier) => ({
        ...tier,
        name: tier.name.trim(),
        price: Math.max(0, Number(tier.price) || 0),
        quantity: Math.max(1, Math.floor(Number(tier.quantity) || 1)),
      })),
      status: status,
    };
    if (exists) {
      setEvents(events.map((e) => (e.id === event.id ? clean : e)));
      send(() => api.updateEvent(clean.id, clean));
    } else {
      setEvents([...events, clean]);
      send(() => api.addEvent(clean));
    }
    showToast(publish ? "Event published 🎉" : "Draft saved.");
  };

  /* Small change on an event (for example salesOpen: false to pause ticket sales). */
  const updateEvent = (eventId, changes, message) => {
    setEvents(events.map((e) => (e.id === eventId ? { ...e, ...changes } : e)));
    send(() => api.updateEvent(eventId, changes));
    if (message) showToast(message);
  };

  /* Copies an event as a new draft (no date, nothing sold). Returns the new id. */
  const duplicateEvent = (eventId) => {
    const original = events.find((e) => e.id === eventId);
    const copy = {
      ...original,
      id: makeId("evt"),
      title: original.title + " (copy)",
      date: "",
      status: "draft",
      featured: false,
      salesOpen: true,
      tiers: original.tiers.map((t) => ({ ...t, id: makeId("tier"), sold: 0 })),
      createdAt: todayIso(),
    };
    setEvents([...events, copy]);
    send(() => api.addEvent(copy));
    showToast("Copy created as a draft.");
    return copy.id;
  };

  /* Cancels an event: every booking is cancelled and refunded. */
  const cancelEvent = (eventId) => {
    const event = events.find((e) => e.id === eventId);
    setTickets(
      tickets.map((t) =>
        t.eventId === eventId && t.status === "confirmed"
          ? { ...t, status: "cancelled" }
          : t,
      ),
    );
    setEvents(
      events.map((e) =>
        e.id === eventId
          ? {
              ...e,
              status: "cancelled",
              tiers: e.tiers.map((t) => ({ ...t, sold: 0 })),
            }
          : e,
      ),
    );
    const toCancel = tickets.filter(
      (t) => t.eventId === eventId && t.status === "confirmed",
    );
    send(async () => {
      for (const t of toCancel) await api.cancelTicket(t.id);
      await api.updateEvent(eventId, {
        status: "cancelled",
        tiers: event.tiers.map((t) => ({ ...t, sold: 0 })),
      });
    });
    logAction(
      event.title + " was cancelled by its host (all buyers refunded)",
      "x",
    );
    showToast("Event cancelled. Every buyer is refunded.");
  };

  /* Door check-in. code = ticket number or the text of the QR code. Returns an error or "". */
  const checkInTicket = (eventId, code) => {
    const text = code.trim().toUpperCase();
    const number = text.startsWith("YALLAWIN:")
      ? text.split(":")[1]
      : text.replace(/^#/, "");
    const ticket = tickets.find((t) => t.id.toUpperCase() === number);
    if (!ticket) return "No ticket #" + number + " was found.";
    if (ticket.eventId !== eventId)
      return "Ticket #" + ticket.id + " is for another event.";
    if (ticket.status !== "confirmed")
      return "Ticket #" + ticket.id + " was cancelled.";
    if (ticket.checkedIn)
      return (
        "Ticket #" +
        ticket.id +
        " was already scanned at " +
        ticket.checkedInAt +
        "."
      );
    const now = new Date();
    const time =
      String(now.getHours()).padStart(2, "0") +
      ":" +
      String(now.getMinutes()).padStart(2, "0");
    setTickets(
      tickets.map((t) =>
        t.id === ticket.id ? { ...t, checkedIn: true, checkedInAt: time } : t,
      ),
    );
    send(() =>
      api.updateTicket(ticket.id, { checkedIn: true, checkedInAt: time }),
    );
    showToast(
      "✔ #" +
        ticket.id +
        " checked in · " +
        ticket.qty +
        (ticket.qty > 1 ? " guests" : " guest"),
    );
    return "";
  };

  /* Demo: a real app would send an email / SMS to each buyer. */
  const messageAttendees = (eventId, text, count) => {
    const event = events.find((e) => e.id === eventId);
    logAction(
      "Message sent to " + count + " buyers of " + event.title,
      "message",
    );
    showToast("Message sent to " + count + " buyers.");
  };

  /* The organization closes its account: hidden events, no sign in. */
  const deactivateOrganization = (orgId) => {
    const org = organizations.find((o) => o.id === orgId);
    setOrganizations(
      organizations.map((o) =>
        o.id === orgId ? { ...o, status: "deactivated", verified: false } : o,
      ),
    );
    setEvents(
      events.map((e) =>
        e.orgId === orgId && e.status === "published"
          ? { ...e, status: "draft" }
          : e,
      ),
    );
    send(() =>
      api.updateOrganization(orgId, { status: "deactivated", verified: false }),
    );
    events
      .filter((e) => e.orgId === orgId && e.status === "published")
      .forEach((e) => send(() => api.updateEvent(e.id, { status: "draft" })));
    logAction(org.name + " deactivated its organization", "building");
    api.saveToken(null);
    setCurrentUserId(null);
    showToast("Organization deactivated. We're sad to see you go.");
  };

  /* A user deletes their own account. Their bookings stay in the sales history without a name. */
  const deleteOwnAccount = (userId) => {
    setUsers(users.filter((u) => u.id !== userId));
    setTickets(
      tickets.map((t) => (t.userId === userId ? { ...t, userId: null } : t)),
    );
    setReviews(
      reviews.map((r) => (r.userId === userId ? { ...r, userId: null } : r)),
    );
    send(() => api.deleteUser(userId));
    api.saveToken(null);
    setCurrentUserId(null);
    showToast("Your account was deleted.");
  };

  const deleteEvent = (eventId) => {
    setEvents(events.filter((e) => e.id !== eventId));
    send(() => api.deleteEvent(eventId));
    showToast("Event deleted.");
  };

  /* -------------------------- tickets -------------------------- */

  /* Books tickets: saves the ticket and adds the quantity to the sold count. Returns the ticket. */
  const bookTickets = (booking) => {
    const event = events.find((e) => e.id === booking.eventId);
    const tier = event.tiers.find((t) => t.id === booking.tierId);
    const fee = tier.price > 0 ? settings.serviceFeePerTicket * booking.qty : 0;
    const ticket = {
      id: makeTicketNumber(),
      userId: user.id,
      eventId: event.id,
      tierId: tier.id,
      qty: booking.qty,
      price: tier.price,
      fee: fee,
      total: tier.price * booking.qty + fee,
      payment: booking.payment,
      name: booking.name,
      email: booking.email,
      phone: booking.phone,
      status: "confirmed",
      date: todayIso(),
    };
    setTickets([...tickets, ticket]);
    send(() => api.addTicket(ticket));
    setEvents(
      events.map((e) =>
        e.id === event.id
          ? {
              ...e,
              tiers: e.tiers.map((t) =>
                t.id === tier.id ? { ...t, sold: t.sold + booking.qty } : t,
              ),
            }
          : e,
      ),
    );
    return ticket;
  };

  /* Cancels a booking and gives the spots back. */
  const cancelBooking = (ticketId) => {
    const ticket = tickets.find((t) => t.id === ticketId);
    setTickets(
      tickets.map((t) =>
        t.id === ticketId ? { ...t, status: "cancelled" } : t,
      ),
    );
    setEvents(
      events.map((e) =>
        e.id === ticket.eventId
          ? {
              ...e,
              tiers: e.tiers.map((t) =>
                t.id === ticket.tierId
                  ? { ...t, sold: Math.max(0, t.sold - ticket.qty) }
                  : t,
              ),
            }
          : e,
      ),
    );
    send(() => api.cancelTicket(ticketId));
    showToast("Booking cancelled. You will be refunded in 3 to 5 days.");
  };

  /* -------------------------- reviews -------------------------- */

  const addReview = (eventId, rating, tags, text) => {
    const review = {
      id: makeId("rev"),
      eventId: eventId,
      userId: user.id,
      authorName: shortName(user),
      rating: rating,
      tags: tags,
      text: text.trim(),
      reply: null,
      date: todayIso(),
    };
    setReviews([review, ...reviews]);
    send(() => api.addReview(review));
    showToast("Thanks for your review!");
  };

  const replyToReview = (reviewId, text) => {
    setReviews(
      reviews.map((r) =>
        r.id === reviewId
          ? { ...r, reply: { text: text.trim(), date: todayIso() } }
          : r,
      ),
    );
    send(() => api.replyReview(reviewId, text.trim()));
    showToast("Reply posted.");
  };

  /* ----------------------- organizations ----------------------- */

  const updateOrganization = (orgId, changes) => {
    setOrganizations(
      organizations.map((o) => (o.id === orgId ? { ...o, ...changes } : o)),
    );
    send(() => api.updateOrganization(orgId, changes));
  };

  /* "Apply to get verified": creates the admin account + the organization (status "pending"). */
  const applyOrganization = (info, documents) => {
    const userId = makeId("usr");
    const orgId = makeId("org");
    const admin = {
      id: userId,
      role: "org",
      firstName: info.name.trim(),
      lastName: "",
      email: info.adminEmail.trim().toLowerCase(),
      password: info.password,
      phone: "",
      phoneVerified: true,
      interests: [],
      likes: [],
      orgId: orgId,
      createdAt: todayIso(),
    };
    const org = {
      id: orgId,
      organizationId: null,
      name: info.name.trim(),
      ownerId: userId,
      status: "pending",
      verified: false,
      /* With the backend, the admin approves it (usually 24-48h). Without it, the demo approves it alone. */
      reviewDueAt:
        Date.now() + (online ? 48 * 3600 : Data.demoReviewSeconds) * 1000,
      submittedAt: Date.now(),
      type: info.type,
      city: info.city.trim(),
      website: info.website.trim(),
      bio: "",
      contactEmail: admin.email,
      eventTypes: info.eventTypes,
      bank: { holder: info.name.trim(), name: "" },
      documents: documents,
      createdAt: todayIso(),
    };
    setUsers([...users, admin]);
    setOrganizations([...organizations, org]);
    send(async () => {
      await api.addUser(admin);
      await api.addOrganization(org);
    });
    return org;
  };

  /* The (simulated) trust team approves the application and gives an OrganizationID. */
  const approveOrganization = (orgId) => {
    /* With the backend, only the admin approves (in /admin/organizations). */
    if (online && (!user || user.role !== "admin")) return;
    const org = organizations.find((o) => o.id === orgId);
    const slug =
      org.name
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 12) || "TEAM";
    const organizationId =
      "ORG-" + slug + "-" + (1000 + Math.floor(Math.random() * 9000));
    updateOrganization(orgId, {
      status: "approved",
      verified: true,
      organizationId: organizationId,
    });
  };

  const requestPayout = (orgId, eventIds, gross) => {
    const fee = Math.round(gross * settings.platformFeeRate);
    const payout = {
      id: makeId("pay"),
      orgId: orgId,
      eventIds: eventIds,
      gross: gross,
      fee: fee,
      net: gross - fee,
      status: "processing",
      date: todayIso(),
    };
    setPayouts([payout, ...payouts]);
    send(() => api.addPayout(payout));
    const orgName =
      (organizations.find((o) => o.id === orgId) || {}).name ||
      "an organization";
    logAction(
      "Payout request from " + orgName + " (" + (gross - fee) + " TND)",
      "payouts",
    );
    showToast("Payout requested.");
  };

  /* Puts back the original demo data from Data.js. */
  const resetDemoData = () => {
    /* With the backend, the database is the real data: reload it instead. */
    if (online) {
      loadAll();
      showToast("Data reloaded from the database.");
      return;
    }
    setUsers(Data.users);
    setOrganizations(Data.organizations);
    setEvents(Data.events);
    setTickets(Data.tickets);
    setReviews(Data.reviews);
    setPayouts(Data.payouts);
    setSettings(Data.siteSettings);
    setActivity(Data.adminActivity);
    setCurrentUserId(null);
    showToast("Demo data restored.");
  };

  /* ---------------------------- admin ---------------------------- */
  /* Every function below is only used by the admin dashboard (/admin). */

  const nameOf = (userId) => {
    const found = users.find((u) => u.id === userId);
    return found ? (found.firstName + " " + found.lastName).trim() : "a user";
  };

  /* "active" or "suspended". A suspended account cannot sign in. */
  const setUserStatus = (userId, status) => {
    updateUser(userId, { status: status });
    logAction(
      (status === "suspended" ? "Suspended " : "Reactivated ") + nameOf(userId),
      "user",
    );
    showToast(
      status === "suspended" ? "Account suspended." : "Account reactivated.",
    );
  };

  /* Deletes an attendee account. Their bookings stay in the sales history without a name. */
  const deleteUser = (userId) => {
    const name = nameOf(userId);
    setUsers(users.filter((u) => u.id !== userId));
    setTickets(
      tickets.map((t) => (t.userId === userId ? { ...t, userId: null } : t)),
    );
    send(() => api.deleteUser(userId));
    logAction("Deleted the account of " + name, "trash");
    showToast("Account deleted.");
  };

  const adminApproveOrganization = (orgId) => {
    approveOrganization(orgId);
    const org = organizations.find((o) => o.id === orgId);
    logAction("Approved organization " + org.name, "verified");
    showToast(org.name + " is approved and verified.");
  };

  /* status: "approved", "suspended" or "rejected". */
  const setOrganizationStatus = (orgId, status) => {
    const org = organizations.find((o) => o.id === orgId);
    updateOrganization(orgId, {
      status: status,
      verified: status === "approved" ? org.verified : false,
    });
    const words = {
      approved: "Reactivated",
      suspended: "Suspended",
      rejected: "Rejected",
    };
    logAction(words[status] + " organization " + org.name, "building");
    showToast(org.name + ": " + words[status].toLowerCase() + ".");
  };

  const setOrganizationVerified = (orgId, verified) => {
    const org = organizations.find((o) => o.id === orgId);
    updateOrganization(orgId, { verified: verified });
    logAction(
      (verified ? "Verified " : "Removed the badge of ") + org.name,
      "verified",
    );
  };

  /* Featured events are shown first in "Top picks" on the home page. */
  const toggleFeatured = (eventId) => {
    const event = events.find((e) => e.id === eventId);
    setEvents(
      events.map((e) =>
        e.id === eventId ? { ...e, featured: !e.featured } : e,
      ),
    );
    send(() => api.updateEvent(eventId, { featured: !event.featured }));
    logAction(
      (event.featured ? "Unpinned " : "Featured ") + event.title,
      "sparkle",
    );
    showToast(
      event.featured ? "Removed from Top picks." : "Pinned to Top picks ✨",
    );
  };

  /* "published" (visible on the home page) or "draft" (hidden). */
  const setEventVisibility = (eventId, status) => {
    const event = events.find((e) => e.id === eventId);
    setEvents(
      events.map((e) => (e.id === eventId ? { ...e, status: status } : e)),
    );
    send(() => api.updateEvent(eventId, { status: status }));
    logAction(
      (status === "published" ? "Published " : "Hid ") + event.title,
      "calendar",
    );
    showToast(
      status === "published"
        ? "Event is visible again."
        : "Event hidden from the website.",
    );
  };

  const adminDeleteEvent = (eventId) => {
    const event = events.find((e) => e.id === eventId);
    deleteEvent(eventId);
    logAction("Deleted event " + event.title, "trash");
  };

  const adminCancelBooking = (ticketId) => {
    cancelBooking(ticketId);
    logAction("Cancelled and refunded booking #" + ticketId, "ticketPlain");
  };

  const deleteReview = (reviewId) => {
    const review = reviews.find((r) => r.id === reviewId);
    setReviews(reviews.filter((r) => r.id !== reviewId));
    send(() => api.deleteReview(reviewId));
    logAction("Removed a review by " + review.authorName, "message");
    showToast("Review removed.");
  };

  const markPayoutPaid = (payoutId) => {
    const payout = payouts.find((p) => p.id === payoutId);
    const org = organizations.find((o) => o.id === payout.orgId);
    setPayouts(
      payouts.map((p) =>
        p.id === payoutId ? { ...p, status: "paid", paidAt: todayIso() } : p,
      ),
    );
    send(() =>
      api.updatePayout(payoutId, { status: "paid", paidAt: todayIso() }),
    );
    logAction(
      "Paid " + payout.net + " TND to " + (org ? org.name : "an organization"),
      "payouts",
    );
    showToast("Payout marked as paid.");
  };

  const updateSettings = (changes, message) => {
    setSettings({ ...settings, ...changes });
    send(() => api.updateSettings(changes));
    logAction(message || "Updated the site settings", "sliders");
    showToast("Settings saved.");
  };

  /* Notifications of the organization dashboard (bell icon). */
  const orgNotifications = [];
  if (organization) {
    const orgEventIds = events
      .filter((e) => e.orgId === organization.id)
      .map((e) => e.id);
    const needReply = reviews.filter(
      (r) => orgEventIds.includes(r.eventId) && !r.reply,
    ).length;
    if (needReply > 0) {
      orgNotifications.push({
        id: "reviews",
        icon: "message",
        text: needReply + " reviews waiting for a reply",
        to: "/org/reviews",
      });
    }
    events
      .filter((e) => e.orgId === organization.id)
      .forEach((e) => {
        const status = eventStatus(e);
        if (status === "sold_out") {
          orgNotifications.push({
            id: "so-" + e.id,
            icon: "ticket",
            text: e.title + " is sold out",
            to: "/org/events/" + e.id,
          });
        }
        if (status === "almost_full") {
          orgNotifications.push({
            id: "af-" + e.id,
            icon: "ticket",
            text: e.title + " is almost full",
            to: "/org/events/" + e.id,
          });
        }
      });
  }

  /* Props that almost every attendee page needs. */
  const shared = {
    settings: settings,
    user: user,
    users: users,
    organizations: organizations,
    events: events,
    tickets: tickets,
    reviews: reviews,
    onLogout: logout,
    onToggleLike: toggleLike,
  };

  /* Props that every dashboard page needs. */
  const orgProps = {
    settings: settings,
    user: user,
    organization: organization,
    users: users,
    events: events,
    tickets: tickets,
    reviews: reviews,
    notifications: orgNotifications,
  };

  /* Props that every admin page needs. */
  const adminProps = {
    user: user,
    users: users,
    organizations: organizations,
    events: events,
    tickets: tickets,
    reviews: reviews,
    payouts: payouts,
    settings: settings,
    activity: activity,
    showToast: showToast,
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Admin dashboard (green theme). Only role "admin" can enter. */}
        <Route
          path="/admin"
          element={
            <AdminLayout
              user={user}
              organizations={organizations}
              payouts={payouts}
              reviews={reviews}
              onLogout={logout}
            ></AdminLayout>
          }
        >
          <Route
            index
            element={<AdminOverview {...adminProps}></AdminOverview>}
          ></Route>
          <Route
            path="users"
            element={
              <AdminUsers
                {...adminProps}
                onSetStatus={setUserStatus}
                onDelete={deleteUser}
              ></AdminUsers>
            }
          ></Route>
          <Route
            path="organizations"
            element={
              <AdminOrganizations
                {...adminProps}
                onApprove={adminApproveOrganization}
                onSetStatus={setOrganizationStatus}
                onSetVerified={setOrganizationVerified}
              ></AdminOrganizations>
            }
          ></Route>
          <Route
            path="events"
            element={
              <AdminEvents
                {...adminProps}
                onToggleFeatured={toggleFeatured}
                onSetVisibility={setEventVisibility}
                onDelete={adminDeleteEvent}
              ></AdminEvents>
            }
          ></Route>
          <Route
            path="bookings"
            element={
              <AdminBookings
                {...adminProps}
                onCancel={adminCancelBooking}
              ></AdminBookings>
            }
          ></Route>
          <Route
            path="reviews"
            element={
              <AdminReviews
                {...adminProps}
                onDelete={deleteReview}
              ></AdminReviews>
            }
          ></Route>
          <Route
            path="payouts"
            element={
              <AdminPayouts
                {...adminProps}
                onMarkPaid={markPayoutPaid}
              ></AdminPayouts>
            }
          ></Route>
          <Route
            path="settings"
            element={
              <AdminSettings
                {...adminProps}
                onUpdateSettings={updateSettings}
                onUpdateUser={updateUser}
                onChangePassword={changePassword}
                onResetDemo={resetDemoData}
              ></AdminSettings>
            }
          ></Route>
        </Route>

        {/* Attendee pages */}
        <Route path="/" element={<Home {...shared}></Home>}></Route>
        <Route
          path="/event/:id"
          element={
            <EventDetails
              {...shared}
              onAddReview={addReview}
              showToast={showToast}
            ></EventDetails>
          }
        ></Route>
        <Route
          path="/checkout/:id/:qty"
          element={<Checkout {...shared} onBook={bookTickets}></Checkout>}
        ></Route>
        <Route
          path="/ticket/:id"
          element={<BookingConfirmed {...shared}></BookingConfirmed>}
        ></Route>
        <Route
          path="/going"
          element={
            <GoingTo
              {...shared}
              onCancelBooking={cancelBooking}
              onAddReview={addReview}
            ></GoingTo>
          }
        ></Route>
        <Route
          path="/my-events"
          element={
            <MyEvents {...shared} onDeleteEvent={deleteEvent}></MyEvents>
          }
        ></Route>
        <Route
          path="/my-events/new"
          element={
            <HostEvent
              {...shared}
              onSave={saveEvent}
              onDelete={deleteEvent}
              showToast={showToast}
            ></HostEvent>
          }
        ></Route>
        <Route
          path="/my-events/:id"
          element={
            <HostEvent
              {...shared}
              onSave={saveEvent}
              onDelete={deleteEvent}
              showToast={showToast}
            ></HostEvent>
          }
        ></Route>
        <Route
          path="/profile"
          element={
            <Profile
              {...shared}
              onDeleteAccount={deleteOwnAccount}
              onUpdateUser={updateUser}
              onChangePassword={changePassword}
              showToast={showToast}
            ></Profile>
          }
        ></Route>

        {/* Sign in / sign up — attendees */}
        <Route
          path="/login"
          element={<Login user={user} onLogin={login}></Login>}
        ></Route>
        <Route
          path="/register"
          element={<Register user={user} onRegister={register}></Register>}
        ></Route>
        <Route
          path="/forgot-password"
          element={
            <ForgotPassword
              resetRequest={resetRequest}
              onRequestReset={requestReset}
              onResend={resendResetCode}
              onConfirmReset={confirmReset}
            ></ForgotPassword>
          }
        ></Route>
        <Route
          path="/verify"
          element={
            <TwoStepVerification
              user={user}
              pendingLogin={pendingLogin}
              onVerify={verifyCode}
              onResend={resendCode}
              onCancel={cancelLogin}
            ></TwoStepVerification>
          }
        ></Route>

        {/* Sign in / sign up — organizations */}
        <Route
          path="/login/organization"
          element={<OrgLogin user={user} onLogin={login}></OrgLogin>}
        ></Route>
        <Route
          path="/forgot-password/organization"
          element={
            <OrgForgotPassword
              organizations={organizations}
              resetRequest={resetRequest}
              onRequestReset={requestReset}
              onConfirmReset={confirmReset}
            ></OrgForgotPassword>
          }
        ></Route>
        <Route
          path="/register/organization"
          element={
            <ApplyOrganization
              users={users}
              onApply={applyOrganization}
            ></ApplyOrganization>
          }
        ></Route>
        <Route
          path="/register/organization/submitted/:id"
          element={
            <ApplicationSubmitted
              organizations={organizations}
              onApprove={approveOrganization}
              showToast={showToast}
            ></ApplicationSubmitted>
          }
        ></Route>

        {/* Organization dashboard (the layout shows the sidebar + the page) */}
        <Route
          path="/org"
          element={
            <DashboardLayout
              user={user}
              organization={organization}
              onLogout={logout}
            ></DashboardLayout>
          }
        >
          <Route index element={<Overview {...orgProps}></Overview>}></Route>
          <Route
            path="events"
            element={<Events {...orgProps} onDelete={deleteEvent}></Events>}
          ></Route>
          <Route
            path="events/new"
            element={
              <CreateEvent
                {...orgProps}
                onSave={saveEvent}
                onDelete={deleteEvent}
                showToast={showToast}
              ></CreateEvent>
            }
          ></Route>
          <Route
            path="events/:id"
            element={
              <OrgEventPage
                {...orgProps}
                payouts={payouts}
                onUpdateEvent={updateEvent}
                onDuplicate={duplicateEvent}
                onCancelEvent={cancelEvent}
                onCheckIn={checkInTicket}
                onMessage={messageAttendees}
                showToast={showToast}
              ></OrgEventPage>
            }
          ></Route>
          <Route
            path="events/:id/report"
            element={
              <OrgEventPage
                {...orgProps}
                payouts={payouts}
                onUpdateEvent={updateEvent}
                onDuplicate={duplicateEvent}
                onCancelEvent={cancelEvent}
                onCheckIn={checkInTicket}
                onMessage={messageAttendees}
                showToast={showToast}
              ></OrgEventPage>
            }
          ></Route>
          <Route
            path="events/:id/edit"
            element={
              <CreateEvent
                {...orgProps}
                onSave={saveEvent}
                onDelete={deleteEvent}
                showToast={showToast}
              ></CreateEvent>
            }
          ></Route>
          <Route
            path="reviews"
            element={<Reviews {...orgProps} onReply={replyToReview}></Reviews>}
          ></Route>
          <Route
            path="payouts"
            element={
              <Payouts
                {...orgProps}
                payouts={payouts}
                onRequestPayout={requestPayout}
                showToast={showToast}
              ></Payouts>
            }
          ></Route>
          <Route
            path="settings"
            element={
              <Settings
                {...orgProps}
                onDeactivate={deactivateOrganization}
                onUpdateOrganization={updateOrganization}
                onUpdateUser={updateUser}
                onChangePassword={changePassword}
                onLogout={logout}
                onResetDemo={resetDemoData}
                showToast={showToast}
              ></Settings>
            }
          ></Route>
        </Route>

        <Route
          path="/app"
          element={<Navigate to="/" replace></Navigate>}
        ></Route>
        <Route path="*" element={<NotFound></NotFound>}></Route>
      </Routes>
      <Toast toast={toast} onClose={() => setToast(null)}></Toast>
    </BrowserRouter>
  );
}

export default App;
