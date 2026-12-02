import { and, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { eventRsvps } from "../../db/schema.js";
import requireMember from "./_member.js";

export default async (req) => {
  const auth = await requireMember();
  if (auth.error) return auth.error;
  const { user } = auth;

  if (req.method === "GET") {
    const rows = await db.select().from(eventRsvps).where(eq(eventRsvps.identityId, user.id));
    return Response.json({ rsvps: rows });
  }

  if (req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const eventSlug = String(body.eventSlug || "").trim().slice(0, 120);
    const eventTitle = String(body.eventTitle || "").trim().slice(0, 160);
    const guests = Math.min(10, Math.max(1, Number(body.guests) || 1));
    if (!eventSlug || !eventTitle) {
      return Response.json({ error: "Event is required." }, { status: 400 });
    }
    const rows = await db
      .insert(eventRsvps)
      .values({ identityId: user.id, eventSlug, eventTitle, guests })
      .onConflictDoUpdate({
        target: [eventRsvps.identityId, eventRsvps.eventSlug],
        set: { eventTitle, guests },
      })
      .returning();
    return Response.json({ rsvp: rows[0] }, { status: 201 });
  }

  if (req.method === "DELETE") {
    const url = new URL(req.url);
    const slug = String(url.searchParams.get("slug") || "").trim();
    if (!slug) return Response.json({ error: "Event is required." }, { status: 400 });
    await db
      .delete(eventRsvps)
      .where(and(eq(eventRsvps.identityId, user.id), eq(eventRsvps.eventSlug, slug)));
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Method Not Allowed" }, { status: 405 });
};
