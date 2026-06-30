require("dotenv").config();

const express = require("express");
const { authorize } = require("./controller/auth.controller");

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/auth", require("./routes/auth.routes"));
app.use(authorize);
app.use("/vendors", require("./routes/vendor.routes"));
app.use("/work-requirement", require("./routes/workreq.routes"));
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
