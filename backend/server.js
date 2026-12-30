const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Movie Ticket Booking API");
});

app.use("/api/movies", require("./routes/movies"));
app.use("/api/showtimes", require("./routes/showtimes"));
app.use("/api/rooms", require("./routes/rooms"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/bookings", require("./routes/bookings"));

app.listen(3000, () => {
  console.log("Server dang chay o cong 3000");
});