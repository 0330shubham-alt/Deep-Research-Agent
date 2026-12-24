import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import graph from "./graph.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const Port = process.env.PORT || process.env.Port || 8000;

app.get("/health", (req, res) => {
  return res.status(200).send("Server is running!");
});

app.post("/chat", async (req, res) => {
  const { query } = req.body;
  const aiMsg = await graph.invoke({
    messages: [{ role: "user", content: query }],
  });

  const content = aiMsg.messages[aiMsg.messages.length - 1]?.content;
  console.log(content);
  return res.json({ response: content });
});

const frontendDist = path.resolve(__dirname, "../frontend/dist");
app.use(express.static(frontendDist));
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(frontendDist, "index.html"));
});

app.listen(Port, () => {
  console.log(`server is running on port ${Port}`);
});
