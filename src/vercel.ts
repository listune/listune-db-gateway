import "dotenv/config";
import { handle } from "@hono/node-server/vercel";
import { createPool } from "./db/mysql.js";
import { createApp } from "./app.js";

const pool = createPool();
const app = createApp(pool);

export default handle(app);
