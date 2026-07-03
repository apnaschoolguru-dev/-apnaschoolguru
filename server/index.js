import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDb } from "./db.js";
import { setMongoMode } from "./store.js";
import { setAuthMongoMode } from "./auth.js";
import { api } from "./routes/api.js";

const app = express();
const port = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const mongoConnected = await connectDb();
setMongoMode(mongoConnected);
setAuthMongoMode(mongoConnected);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());
app.use(morgan("dev"));
app.use("/api", api);

const distPath = path.join(__dirname, "..", "client", "dist");
app.use(express.static(distPath));
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(port, () => {
  console.log(`Apna Gurukul app: http://localhost:${process.env.CLIENT_PORT || 5173}`);
  console.log(`Apna Gurukul API: http://localhost:${port}/api/health`);
});
