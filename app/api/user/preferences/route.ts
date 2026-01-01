import { NextResponse } from 'next/server';
import { UserRepository } from '@/lib/db/repositories/user-repo';

const userRepo = new UserRepository();

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { userId, ...prefs } = body;

        if (!userId) {
            return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
        }

        // Check if user exists, if not create (Self-healing similar to log)
        // Though ideally settings are only accessible if user exists.
        // But for MVP safety:
        let user = await userRepo.getUser(userId);
        if (!user) {
            await userRepo.createUser(userId);
        }

        await userRepo.updatePreferences(userId, prefs);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to update preferences:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
