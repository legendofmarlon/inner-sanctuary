import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { memberProfiles } from "../../db/schema.js";
import requireMember from "./_member.js";

const ELEMENTS = ["fire", "water", "earth", "air", "ether", ""];

export default async (req) => {
  const auth = await requireMember();
  if (auth.error) return auth.error;
  const { user } = auth;

  if (req.method === "GET") {
    const rows = await db.select().from(memberProfiles).where(eq(memberProfiles.identityId, user.id));
    return Response.json({ profile: rows[0] ?? null, email: user.email });
  }

  if (req.method === "PUT") {
    const body = await req.json().catch(() => ({}));
    const displayName = String(body.displayName || "").trim().slice(0, 80);
    const anchorWord = String(body.anchorWord || "").trim().toUpperCase().slice(0, 24);
    const favoriteElement = ELEMENTS.includes(body.favoriteElement) ? body.favoriteElement : "";
    const now = new Date();
    const rows = await db
      .insert(memberProfiles)
      .values({ identityId: user.id, email: user.email, displayName, anchorWord, favoriteElement, updatedAt: now })
      .onConflictDoUpdate({
        target: memberProfiles.identityId,
        set: { displayName, anchorWord, favoriteElement, email: user.email, updatedAt: now },
      })
      .returning();
    return Response.json({ profile: rows[0] });
  }

  return Response.json({ error: "Method Not Allowed" }, { status: 405 });
};
