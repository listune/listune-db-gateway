import "dotenv/config";
import { handle } from "@hono/node-server/vercel";
import { createPool } from "../src/db/mysql.js";
import { createApp } from "../src/app.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

const pool = createPool();
const app = createApp(pool);

export default handle(app);
