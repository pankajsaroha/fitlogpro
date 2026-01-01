import { NextResponse } from 'next/server';
import { FoodLogRepository } from '@/lib/db/repositories/food-log-repo';
import { UserRepository } from '@/lib/db/repositories/user-repo';

const foodLogRepo = new FoodLogRepository();
const userRepo = new UserRepository();

export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (!body.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Self-healing: Ensure user exists
        const user = await userRepo.getUser(body.userId);
        if (!user) {
            // Auto-create user with the provided ID to maintain client session consistency
            // This happens if DB was reset but client has an old ID
            await userRepo.createUser(body.userId);
        }

        const result = await foodLogRepo.createLog(body);

        return NextResponse.json({ success: true, data: result });
    } catch (error) {
        console.error('Logging failed:', error);
        return NextResponse.json(
            { error: 'Failed to log food.' },
            { status: 500 }
        );
    }
}
