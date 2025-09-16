import express from "express";
import cors from "cors";
import "dotenv/config";
import { router } from "./routes.js";

const PORT = Number(process.env.PORT || 8080);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.use("/api", router);

app.get("/", (_, res) => res.send("Chat-to-Visualization API is running"));

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
