import { db } from './index.ts';
import { profiles, workerProfiles, employerProfiles } from './schema.ts';
import { eq } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string, name?: string, role: string = 'worker') {
  try {
    const existing = await db.select().from(profiles).where(eq(profiles.id, uid));
    if (existing.length > 0) {
      return existing[0];
    }

    const inserted = await db.insert(profiles)
      .values({
        id: uid,
        email,
        name: name || email.split('@')[0],
        role,
        status: 'active',
      })
      .onConflictDoUpdate({
        target: profiles.id,
        set: {
          email,
          updatedAt: new Date(),
        }
      })
      .returning();

    const user = inserted[0];

    if (role === 'worker') {
      await db.insert(workerProfiles)
        .values({
          userId: user.id,
        })
        .onConflictDoNothing();
    } else if (role === 'employer') {
      await db.insert(employerProfiles)
        .values({
          userId: user.id,
          companyName: user.name,
        })
        .onConflictDoNothing();
    }

    return user;
  } catch (error) {
    console.error("Database user operation failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function getUserById(id: string) {
  try {
    const result = await db.select().from(profiles).where(eq(profiles.id, id));
    return result[0] || null;
  } catch (error) {
    console.error("Error fetching user by id:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}
