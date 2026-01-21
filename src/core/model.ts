export type CampaignCategory = 'Coupon' | 'On Top' | 'Seasonal';
export type ItemCategory = 'Clothing' | 'Accessories' | 'Electronics';

export interface Item {
    name: string;
    price: number;
    category: ItemCategory;
    quantity: number;
}

export interface Cart {
    items: Item[];
}

export interface Campaign {
    CampaignCategory: CampaignCategory;
    ItemCategory?: ItemCategory;
    amount?: number;
    percentage?: number;
    customerPoints?: number;
    every?: number;
    discount?: number;
}

export interface CalculationResult {
    finalPrice: number;
    totalDiscount: number;
    breakdown: string[];
}

