import { NextResponse } from 'next/server';
import { orchestrator } from '@/lib/llm/orchestrator';
import { normalizeResponse } from '@/lib/llm/normalizer';

export async function POST(request: Request) {
    try {
        const { text, image } = await request.json();

        if (!text && !image) {
            return NextResponse.json(
                { error: 'Input required (text or image)' },
                { status: 400 }
            );
        }

        const rawResult = await orchestrator.generate(text || '', image);
        const normalizedResult = normalizeResponse(rawResult);

        return NextResponse.json({
            success: true,
            data: normalizedResult,
        });
    } catch (error) {
        console.error('Analysis failed:', error);
        return NextResponse.json(
            { error: 'Failed to analyze food. Please try again.' },
            { status: 500 }
        );
    }
}
