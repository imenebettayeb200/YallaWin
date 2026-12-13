const express = require("express");
const userRoute = require("./Routes/userRoute");
const organizationRoute = require("./Routes/organizationRoute");
const eventRoute = require("./Routes/eventRoute");
const ticketRoute = require("./Routes/ticketRoute");
const reviewRoute = require("./Routes/reviewRoute");
const payoutRoute = require("./Routes/payoutRoute");
const settingRoute = require("./Routes/settingRoute");
const connectDb = require("./Configuration/connectDB");
const app = express();
const dotenv = require("dotenv");
const cors = require("cors");
dotenv.config();
const port = process.env.PORT;

connectDb();
app.listen(port, (err) => {
  if (err) {
    console.error("Server Failed", err.message);
  } else console.log(`Server Started at PORT ${port} `);
});
app.use(express.json({ limit: "10mb" })); // uploaded photos are sent as text
app.use(cors());
app.use("/api", userRoute);
app.use("/api", organizationRoute);
app.use("/api", eventRoute);
app.use("/api", ticketRoute);
app.use("/api", reviewRoute);
app.use("/api", payoutRoute);
app.use("/api", settingRoute);
