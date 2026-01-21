import { calculateDiscountedPrice } from '../src/core/discount_core';
import { Cart, Campaign } from '../src/core/model';

describe('Discount System Logic', () => {

    test('1. Coupon Fixed: Discount by fix amount', () => {
        const cart: Cart = {
            items: [{ name: 'Shirt', price: 1000, category: 'Clothing', quantity: 1 }],
        };
        const campaigns: Campaign[] = [{ CampaignCategory: 'Coupon', amount: 100 }];

        const result = calculateDiscountedPrice(cart, campaigns);

        expect(result.finalPrice).toBe(900);
        expect(result.totalDiscount).toBe(100);
    });

    test('2. On Top Percentage: Discount only on specified category (and multiply quantity correctly)', () => {
        const cart: Cart = {
            items: [
                { name: 'Shirt', price: 500, category: 'Clothing', quantity: 2 },
                { name: 'Hat', price: 200, category: 'Accessories', quantity: 1 }
            ]
        };
        const campaigns: Campaign[] = [{ CampaignCategory: 'On Top', ItemCategory: 'Clothing', percentage: 10 }];

        const result = calculateDiscountedPrice(cart, campaigns);

        expect(result.finalPrice).toBe(1100);
    });

    test('3. On Top Points: Discount by customer points but not exceeding 20% of total price', () => {
        const cart: Cart = {
            items: [{ name: 'Item', price: 1000, category: 'Clothing', quantity: 1 }],
        };

        const result1 = calculateDiscountedPrice(cart, [{ CampaignCategory: 'On Top', customerPoints: 100 }]);
        expect(result1.finalPrice).toBe(900);

        const result2 = calculateDiscountedPrice(cart, [{ CampaignCategory: 'On Top', customerPoints: 500 }]);
        expect(result2.finalPrice).toBe(800);
    });

    test('4. Seasonal: Discount every X amount', () => {
        const cart: Cart = {
            items: [{ name: 'Item', price: 950, category: 'Clothing', quantity: 1 }],
        };
        const campaigns: Campaign[] = [{ CampaignCategory: 'Seasonal', every: 300, discount: 40 }];

        const result = calculateDiscountedPrice(cart, campaigns);

        expect(result.finalPrice).toBe(830);
    });

    test('5. Error: Cannot use the same campaign category more than one', () => {
        const cart: Cart = {
            items: [{ name: 'A', price: 100, category: 'Clothing', quantity: 1 }]
        };
        const campaigns: Campaign[] = [
            { CampaignCategory: 'Coupon', amount: 10 },
            { CampaignCategory: 'Coupon', percentage: 10 }
        ];

        expect(() => {
            calculateDiscountedPrice(cart, campaigns);
        }).toThrow('You can apply only one campaign from the same campaign category');
    });

    test('6. Error: Negative values are not allowed', () => {
        const cart: Cart = {
            items: [{ name: 'A', price: 100, category: 'Clothing', quantity: 1 }]
        };

        expect(() => {
            calculateDiscountedPrice(cart, [{ CampaignCategory: 'Coupon', amount: -50 }]);
        }).toThrow('Coupon amount cannot be negative');

        expect(() => {
            calculateDiscountedPrice(cart, [{ CampaignCategory: 'Coupon', percentage: -10 }]);
        }).toThrow('Coupon percentage must be between 0 and 100');
    });

    test('7. Edge Case: Final price must not be negative (should be 0)', () => {
        const cart: Cart = {
            items: [{ name: 'Cheap Item', price: 100, category: 'Accessories', quantity: 1 }],
        };
        const campaigns: Campaign[] = [{ CampaignCategory: 'Coupon', amount: 500 }];

        const result = calculateDiscountedPrice(cart, campaigns);

        expect(result.finalPrice).toBe(0);
    });

    test('8. Error: Non-numeric values are not allowed', () => {
        const cart: Cart = {
            items: [{ name: 'A', price: 100, category: 'Clothing', quantity: 1 }]
        };
        expect(() => {
            calculateDiscountedPrice(cart, [{ CampaignCategory: 'Coupon', amount: NaN }]);
        }).toThrow('Coupon amount must be a number');

        expect(() => {
            calculateDiscountedPrice(cart, [{ CampaignCategory: 'On Top', customerPoints: NaN }]);
        }).toThrow('Customer points must be a number');
        expect(() => {
            calculateDiscountedPrice(cart, [{ CampaignCategory: 'Seasonal', every: NaN, discount: 20 }]);
        }).toThrow('Seasonal "every" value must be a number');
        expect(() => {
            calculateDiscountedPrice(cart, [{ CampaignCategory: 'Seasonal', every: 200, discount: NaN }]);
        }).toThrow('Seasonal "discount" value must be a number');
    });
});