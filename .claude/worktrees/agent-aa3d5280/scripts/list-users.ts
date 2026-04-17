import { db } from "../server/db";
import { users } from "../shared/schema/core";

async function listUsers() {
  const allUsers = await db.select().from(users);
  console.log(JSON.stringify(allUsers, null, 2));
}

listUsers().catch(console.error);
