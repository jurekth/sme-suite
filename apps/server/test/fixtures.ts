import type { UserId } from "@sme-suite/domain";
import { user } from "@sme-suite/db/schema/auth";

import { getTestDb } from "./db";

export async function seedUser(id: UserId, email = `${id}@example.test`) {
    const [created] = await getTestDb().insert(user).values({
        id,
        name: `User ${id}`,
        email,
        emailVerified: true,
    }).returning();

    if (!created) {
        throw new Error(`Failed to seed user ${id}`);
    }

    return created;
}
