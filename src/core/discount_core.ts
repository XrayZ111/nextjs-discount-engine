import { Cart, Campaign, CalculationResult } from './model';

export function calculateDiscountedPrice(cart: Cart, campaign: Campaign[]): CalculationResult {
    const firstTotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const coupons = campaign.filter(c => c.CampaignCategory === 'Coupon');
    const onTops = campaign.filter(c => c.CampaignCategory === 'On Top');
    const seasonals = campaign.filter(c => c.CampaignCategory === 'Seasonal');

    if (coupons.length > 1 || onTops.length > 1 || seasonals.length > 1) {
        throw new Error('You can apply only one campaign from the same campaign category');
    }

    let currentPrice = firstTotal;
    const history: string[] = [];

    if (coupons.length > 0) {
        const prevPrice = currentPrice;
        currentPrice = applyCoupon(currentPrice, coupons[0]);

        const discount = Math.min(prevPrice, prevPrice - currentPrice);
        if (discount > 0) {
            history.push(`Coupon: -${discount} THB`);
        }
    }

    if (onTops.length > 0) {
        const prevPrice = currentPrice;
        currentPrice = applyOnTop(currentPrice, onTops[0], cart);

        const discount = Math.min(prevPrice, prevPrice - currentPrice);
        if (discount > 0) {
            history.push(`On Top: -${discount} THB`);
        }
    }

    if (seasonals.length > 0) {
        const prevPrice = currentPrice;
        currentPrice = applySeasonal(currentPrice, seasonals[0]);

        const discount = Math.min(prevPrice, prevPrice - currentPrice);
        if (discount > 0) {
            history.push(`Seasonal: -${discount} THB`);
        }
    }

    const finalPrice = Math.max(0, currentPrice);

    return {
        finalPrice: finalPrice,
        totalDiscount: firstTotal - finalPrice,
        breakdown: history
    };
}

export function applyCoupon(price: number, campaign: Campaign): number {
    if (campaign.amount != null) {
        if (isNaN(campaign.amount)) {
            throw new Error('Coupon amount must be a number');
        }
        if (campaign.amount < 0) {
            throw new Error('Coupon amount cannot be negative');
        }
        return price - campaign.amount;
    }

    if (campaign.percentage != null) {
        if (isNaN(campaign.percentage)) {
            throw new Error('Coupon percentage must be a number');
        }
        if (campaign.percentage < 0 || campaign.percentage > 100) {
            throw new Error('Coupon percentage must be between 0 and 100');
        }
        return price - (price * (campaign.percentage / 100));
    }
    return price;
}

export function applyOnTop(price: number, campaign: Campaign, cart: Cart): number {
    if (campaign.customerPoints != null) {
        if (isNaN(campaign.customerPoints)) {
            throw new Error('Customer points must be a number');
        }
        if (campaign.customerPoints < 0) {
            throw new Error('Customer points cannot be negative');
        }
        const maxDiscount = 0.20 * cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const discount = Math.min(campaign.customerPoints, maxDiscount);
        return price - discount;
    }

    if (campaign.percentage != null && campaign.ItemCategory != null) {
        if (isNaN(campaign.percentage)) {
            throw new Error('On Top percentage must be a number');
        }
        if (campaign.percentage < 0 || campaign.percentage > 100) {
            throw new Error('On Top percentage must be between 0 and 100');
        }
        const categoryTotal = cart.items
            .filter(item => item.category === campaign.ItemCategory)
            .reduce((sum, item) => sum + item.price * item.quantity, 0);
        return price - (categoryTotal * (campaign.percentage / 100));
    }
    return price;
}

export function applySeasonal(price: number, campaign: Campaign): number {
    if (campaign.every != null && campaign.discount != null) {
        if (isNaN(campaign.every)) {
            throw new Error('Seasonal "every" value must be a number');
        }
        if (isNaN(campaign.discount)) {
            throw new Error('Seasonal "discount" value must be a number');
        }
        if (campaign.every <= 0) {
            throw new Error('Seasonal "every" value must be greater than 0');
        }
        if (campaign.discount < 0) {
            throw new Error('Seasonal "discount" value cannot be negative');
        }
        const times = Math.floor(price / campaign.every);
        return price - (times * campaign.discount);
    }
    return price;
}