const express = require("express");
const { handleDecide } = require("./src/engine");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));

app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({ error: "MALFORMED_JSON" });
  }
  return next(err);
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.post("/decide", async (req, res) => {
  const result = await handleDecide(req.body);
  res.status(result.status).json(result.body);
});

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
