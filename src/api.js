import axios from "axios";

/*
 * api.js — every call from the frontend to the YallaWin backend (Express + MongoDB, folder /backend).
 * Same way as the course: axios + the token in localStorage, sent as "Authorization: Bearer <token>".
 *
 * App.jsx loads the lists from here when the backend is running.
 * If the backend is not running, App.jsx keeps using the demo data of Data.js.
 */

export const apiUrl =
  import.meta.env.VITE_API_URL || "http://localhost:8088/api";

const TOKEN_KEY = "yallawin-token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const saveToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

const auth = () => {
  const token = getToken();
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

/* MongoDB calls the id "_id", the frontend calls it "id". */
const DAY_FIELDS = ["date", "createdAt", "approvedAt", "paidAt"];

export function fromApi(doc) {
  const { _id, __v, ...rest } = doc;
  const item = { id: _id, ...rest };
  /* Dates come back as "2027-01-16T00:00:00.000Z", the pages use "2027-01-16". */
  DAY_FIELDS.forEach((key) => {
    if (typeof item[key] === "string" && item[key].length > 10)
      item[key] = item[key].slice(0, 10);
  });
  if (typeof item.reviewDueAt === "string")
    item.reviewDueAt = Date.parse(item.reviewDueAt);
  return item;
}

export function toApi(item) {
  const { id, ...rest } = item;
  return id ? { _id: id, ...rest } : rest;
}

/* For updates: never send the id inside the changes. */
const changesOnly = (changes) => {
  const { id, _id, ...rest } = changes;
  return rest;
};

/* The backend answers 404 when a list is empty: that just means []. */
const getList = (path, key, withToken) =>
  axios
    .get(apiUrl + path, withToken ? auth() : {})
    .then((res) => res.data[key].map(fromApi))
    .catch((error) => {
      if (error.response && error.response.status === 404) return [];
      throw error;
    });

/* ----------------------------- read ----------------------------- */

export const getEvents = () => getList("/events", "events");
export const getOrganizations = () =>
  getList("/organizations", "organizations");
export const getReviews = () => getList("/reviews", "reviews");
export const getSettings = () =>
  axios.get(apiUrl + "/settings").then((res) => fromApi(res.data.settings));

export const getUser = (id) =>
  axios.get(`${apiUrl}/users/${id}`, auth()).then((res) => fromApi(res.data.user));
export const getUsers = () => getList("/users", "users", true);
export const getTickets = () => getList("/tickets", "tickets", true);
export const getUserTickets = (userId) =>
  getList(`/tickets/user/${userId}`, "tickets", true);
export const getEventTickets = (eventId) =>
  getList(`/tickets/event/${eventId}`, "tickets", true);
export const getPayouts = (orgId) =>
  getList("/payouts" + (orgId ? "?orgId=" + orgId : ""), "payouts", true);

/* --------------------------- accounts --------------------------- */

/* email can also be an OrganizationID. Returns { user, token }. */
export const signIn = (email, password) =>
  axios
    .post(apiUrl + "/signIn", { email, password })
    .then((res) => ({ user: fromApi(res.data.user), token: res.data.token }));

export const addUser = (user) => axios.post(apiUrl + "/users", toApi(user));
export const updateUser = (id, changes) =>
  axios.put(`${apiUrl}/users/${id}`, changesOnly(changes), auth());
export const deleteUser = (id) => axios.delete(`${apiUrl}/users/${id}`, auth());

/* ------------------------ organizations ------------------------ */

export const addOrganization = (organization) =>
  axios.post(apiUrl + "/organizations", toApi(organization));
export const updateOrganization = (id, changes) =>
  axios.put(`${apiUrl}/organizations/${id}`, changesOnly(changes), auth());

/* ---------------------------- events ---------------------------- */

export const addEvent = (event) =>
  axios.post(apiUrl + "/events", toApi(event), auth());
export const updateEvent = (id, changes) =>
  axios.put(`${apiUrl}/events/${id}`, changesOnly(changes), auth());
export const deleteEvent = (id) =>
  axios.delete(`${apiUrl}/events/${id}`, auth());

/* --------------------------- tickets --------------------------- */

export const addTicket = (ticket) =>
  axios.post(apiUrl + "/tickets", toApi(ticket), auth());
export const cancelTicket = (id) =>
  axios.put(`${apiUrl}/tickets/${id}/cancel`, {}, auth());
export const updateTicket = (id, changes) =>
  axios.put(`${apiUrl}/tickets/${id}`, changesOnly(changes), auth());

/* --------------------------- reviews --------------------------- */

export const addReview = (review) =>
  axios.post(apiUrl + "/reviews", toApi(review), auth());
export const replyReview = (id, text) =>
  axios.put(`${apiUrl}/reviews/${id}/reply`, { text }, auth());
export const deleteReview = (id) =>
  axios.delete(`${apiUrl}/reviews/${id}`, auth());

/* ---------------------- payouts & settings ---------------------- */

export const addPayout = (payout) =>
  axios.post(apiUrl + "/payouts", toApi(payout), auth());
export const updatePayout = (id, changes) =>
  axios.put(`${apiUrl}/payouts/${id}`, changesOnly(changes), auth());
export const updateSettings = (changes) =>
  axios.put(apiUrl + "/settings", changesOnly(changes), auth());
