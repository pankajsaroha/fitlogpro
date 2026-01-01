import { foodLogs, users, userPreferences } from '@/lib/db/schema';

export interface IUserRepository {
    createUser(id?: string): Promise<typeof users.$inferSelect>;
    getUser(id: string): Promise<typeof users.$inferSelect | undefined>;
    getPreferences(userId: string): Promise<typeof userPreferences.$inferSelect | undefined>;
    updatePreferences(userId: string, prefs: Partial<typeof userPreferences.$inferInsert>): Promise<void>;
}

export interface IFoodLogRepository {
    createLog(log: typeof foodLogs.$inferInsert): Promise<typeof foodLogs.$inferSelect>;
    getLogs(userId: string, date?: string): Promise<(typeof foodLogs.$inferSelect)[]>;
}
