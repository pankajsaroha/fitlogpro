import { db } from '@/lib/db';
import { users, userPreferences } from '@/lib/db/schema';
import { IUserRepository } from './interfaces';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export class UserRepository implements IUserRepository {
    async createUser(id?: string) {
        const userId = id || uuidv4();
        const [user] = await db.insert(users).values({ id: userId }).returning();
        // Create default preferences
        await db.insert(userPreferences).values({ userId: userId });
        return user;
    }

    async getUser(id: string) {
        const [user] = await db.select().from(users).where(eq(users.id, id));
        return user;
    }

    async getPreferences(userId: string) {
        const [prefs] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
        return prefs;
    }

    async updatePreferences(userId: string, prefs: Partial<typeof userPreferences.$inferInsert>) {
        await db
            .update(userPreferences)
            .set(prefs)
            .where(eq(userPreferences.userId, userId));
    }
}
