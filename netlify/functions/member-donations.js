import { desc, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { donationRecords } from "../../db/schema.js";
import requireMember from "./_member.js";

const FUNDS = ["general", "community-seed", "open-mic", "retreat-center", "in-kind"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default async (req) => {
  const auth = await requireMember();
  if (auth.error) return auth.error;
  const { user } = auth;

  if (req.method === "GET") {
    const rows = await db
      .select()
      .from(donationRecords)
      .where(eq(donationRecords.identityId, user.id))
      .orderBy(desc(donationRecords.occurredOn));
    const totalCents = rows.reduce((sum, r) => sum + r.amountCents, 0);
    return Response.json({ donations: rows, totalCents, count: rows.length });
  }

  if (req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const amountCents = Math.round(Number(body.amountDollars) * 100);
    const fund = FUNDS.includes(body.fund) ? body.fund : "general";
    const occurredOn = String(body.occurredOn || "").trim();
    const note = String(body.note || "").trim().slice(0, 280);
    if (!Number.isFinite(amountCents) || amountCents < 100 || amountCents > 100000000) {
      return Response.json({ error: "Enter a donation between $1 and $1,000,000." }, { status: 400 });
    }
    if (!DATE_RE.test(occurredOn)) {
      return Response.json({ error: "Enter the donation date." }, { status: 400 });
    }
    const rows = await db
      .insert(donationRecords)
      .values({ identityId: user.id, amountCents, fund, occurredOn, note })
      .returning();
    return Response.json({ donation: rows[0] }, { status: 201 });
  }

  return Response.json({ error: "Method Not Allowed" }, { status: 405 });
};
