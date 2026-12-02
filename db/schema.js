import { pgTable, serial, text, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

// One row per Identity user. identityId is the Netlify Identity user UUID.
export const memberProfiles = pgTable("member_profiles", {
  identityId: text("identity_id").primaryKey(),
  email: text("email").notNull(),
  displayName: text("display_name").notNull().default(""),
  anchorWord: text("anchor_word").notNull().default(""),
  favoriteElement: text("favorite_element").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Event RSVPs keyed by member + event slug so re-RSVPing updates instead of duplicating.
export const eventRsvps = pgTable(
  "event_rsvps",
  {
    id: serial("id").primaryKey(),
    identityId: text("identity_id").notNull(),
    eventSlug: text("event_slug").notNull(),
    eventTitle: text("event_title").notNull(),
    guests: integer("guests").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => [uniqueIndex("member_event_unique").on(t.identityId, t.eventSlug)]
);

// Self-reported donations (Zeffy is external, so members log amount + date + fund here).
// Amounts are stored in whole cents.
export const donationRecords = pgTable("donation_records", {
  id: serial("id").primaryKey(),
  identityId: text("identity_id").notNull(),
  amountCents: integer("amount_cents").notNull(),
  fund: text("fund").notNull().default("general"),
  occurredOn: text("occurred_on").notNull(),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
});
