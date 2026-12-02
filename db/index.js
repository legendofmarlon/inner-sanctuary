import { drizzle } from "drizzle-orm/netlify-db";
import * as schema from "./schema.js";

// Connection is configured automatically by the Netlify platform.
export const db = drizzle({ schema });
