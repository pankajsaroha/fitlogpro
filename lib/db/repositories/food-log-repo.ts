import { db } from '@/lib/db';
import { foodLogs, ingredientOverrides } from '@/lib/db/schema';
import { IFoodLogRepository } from './interfaces';
import { eq, desc, and, gte, lte } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { startOfDay, endOfDay } from 'date-fns';

export class FoodLogRepository implements IFoodLogRepository {
    async createLog(log: typeof foodLogs.$inferInsert & { ingredients?: typeof ingredientOverrides.$inferInsert[] }) {
        const logId = log.id || uuidv4();
        const { ingredients, ...logData } = log;

        // Transactional insert could be used here if supported by driver/logic, 
        // but simplifying for better-sqlite3 standard flow
        const [insertedLog] = await db.insert(foodLogs).values({ ...logData, id: logId }).returning();

        if (ingredients && ingredients.length > 0) {
            await db.insert(ingredientOverrides).values(
                ingredients.map(ing => ({
                    ...ing,
                    id: uuidv4(),
                    foodLogId: logId
                }))
            );
        }

        return insertedLog;
    }

    async getLogs(userId: string, date?: string) {
        let whereClause = eq(foodLogs.userId, userId);

        if (date) {
            const targetDate = new Date(date);
            const start = startOfDay(targetDate);
            const end = endOfDay(targetDate);

            whereClause = and(
                eq(foodLogs.userId, userId),
                gte(foodLogs.createdAt, start),
                lte(foodLogs.createdAt, end)
            )!;
        }

        return await db.select()
            .from(foodLogs)
            .where(whereClause)
            .orderBy(desc(foodLogs.createdAt));
    }
}
