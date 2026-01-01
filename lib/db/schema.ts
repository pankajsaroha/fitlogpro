import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// Users Table
export const users = sqliteTable('users', {
    id: text('id').primaryKey(), // UUID
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// User Preferences Table
export const userPreferences = sqliteTable('user_preferences', {
    userId: text('user_id').references(() => users.id).primaryKey(),
    theme: text('theme', { enum: ['light', 'dark', 'system'] }).default('system'),
    font: text('font').default('Inter'),
    dailyCalorieTarget: integer('daily_calorie_target').default(2000).notNull(),
    dailyProteinTarget: integer('daily_protein_target').default(150),
    dailyCarbsTarget: integer('daily_carbs_target').default(200),
    dailyFatTarget: integer('daily_fat_target').default(60),
});

// Food Logs Table (The final source of truth for history)
export const foodLogs = sqliteTable('food_logs', {
    id: text('id').primaryKey(), // UUID
    userId: text('user_id').references(() => users.id).notNull(),

    foodName: text('food_name').notNull(),
    originalText: text('original_text'), // What user typed/uploaded context

    quantity: real('quantity').notNull(),
    unit: text('unit').notNull(),

    calories: real('calories').notNull(),
    protein: real('protein').notNull(),
    carbs: real('carbs').notNull(),
    fat: real('fat').notNull(),

    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Ingredient Overrides Table (Tracks what was REMOVED or CHANGED)
export const ingredientOverrides = sqliteTable('ingredient_overrides', {
    id: text('id').primaryKey(), // UUID
    foodLogId: text('food_log_id').references(() => foodLogs.id).notNull(),

    ingredientName: text('ingredient_name').notNull(),
    excluded: integer('excluded', { mode: 'boolean' }).default(false),

    // If we want to track specific macro changes per ingredient later
    // For now, simpler to just track exclusion
});
