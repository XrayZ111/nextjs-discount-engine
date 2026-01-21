import { NextResponse } from 'next/server';
import { calculateDiscountedPrice } from '@/core/discount_core';
import { Cart, Campaign } from '@/core/model';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { cart, campaigns } = body;

        if (!cart || !campaigns) {
            return NextResponse.json(
                { error: 'Missing cart or campaigns data' },
                { status: 400 }
            );
        }

        const result = calculateDiscountedPrice(cart, campaigns);

        return NextResponse.json(result);

    } catch (error: any) {
        return NextResponse.json(
            { error: error.message },
            { status: 400 }
        );
    }
}