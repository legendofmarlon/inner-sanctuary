import { getUser } from "@netlify/identity";

export default async function requireMember() {
  const user = await getUser();
  if (!user) {
    return {
      error: Response.json({ error: "Sign in to view your member page." }, { status: 401 }),
    };
  }
  return { user };
}
