'use client';

import { useState } from 'react';
import { Item, Campaign } from '@/core/model';

export default function POSPage() {
  const [Items, setItems] = useState<Item[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [campType, setCampType] = useState('Coupon');
  const [campVal1, setCampVal1] = useState('');
  const [campVal2, setCampVal2] = useState('');
  const [campVal3, setCampVal3] = useState('');

  const products: Item[] = [
    { name: 'T-Shirt', price: 350, category: 'Clothing', quantity: 1 },
    { name: 'Hat', price: 250, category: 'Accessories', quantity: 1 },
    { name: 'Hoodie', price: 700, category: 'Clothing', quantity: 1 },
    { name: 'Watch', price: 850, category: 'Accessories', quantity: 1 },
    { name: 'Bag', price: 640, category: 'Accessories', quantity: 1 },
    { name: 'Keyboard', price: 1200, category: 'Electronics', quantity: 1 },
  ];

  const [catalogQuantities, setCatalogQuantities] = useState<{ [key: string]: number }>({});
  const getCatalogQty = (name: string) => catalogQuantities[name] || 1;

  const addToCart = (product: Item, qtyToAdd: number) => {
    setResult(null);
    setItems(prev => {
      const existing = prev.find(p => p.name === product.name);
      if (existing) {
        return prev.map(p => p.name === product.name ? { ...p, quantity: p.quantity + qtyToAdd } : p);
      }
      return [...prev, { ...product, quantity: qtyToAdd }];
    });
    setCatalogQuantities(prev => ({ ...prev, [product.name]: 1 }));
  };

  const updateCartQty = (name: string, newQty: number) => {
    setResult(null);
    if (newQty < 1) return;
    setItems(prev => prev.map(item => item.name === name ? { ...item, quantity: newQty } : item));
  };

  const removeFromCart = (name: string) => {
    setResult(null);
    setItems(prev => prev.filter(p => p.name !== name));
  };

  const addCampaign = () => {
    setErrorMsg('');
    if (!campVal1 || campVal1.trim() === '') {
      setErrorMsg('Please enter a value for the campaign.');
      return;
    }

    if (campType === 'Seasonal') {
      if (!campVal3 || campVal3.trim() === '') {
        setErrorMsg('Please enter a value for the campaign.');
        return;
      }
    }

    if (Number(campVal1) < 0 || (campVal3 && Number(campVal3) < 0)) {
      setErrorMsg('Negative values are not allowed.');
      return;
    }
    setResult(null);
    const newCamp: any = { CampaignCategory: campType };

    if (campType === 'Coupon') {
      if (campVal2 === 'Percent') newCamp.percentage = Number(campVal1);
      else newCamp.amount = Number(campVal1);
    }
    else if (campType === 'On Top') {
      if (campVal2 === 'Points') {
        newCamp.customerPoints = Number(campVal1);
      } else {
        newCamp.percentage = Number(campVal1);
        newCamp.ItemCategory = campVal2;
      }
    }
    else if (campType === 'Seasonal') {
      newCamp.every = Number(campVal1);
      newCamp.discount = Number(campVal3);
    }

    setCampaigns([...campaigns, newCamp]);
    setCampVal1(''); setCampVal3('');
  };

  const removeCampaign = (index: number) => {
    setResult(null);
    setCampaigns(prev => prev.filter((_, i) => i !== index));
  };

  const calculateDiscount = async () => {
    setLoading(true);
    setErrorMsg('');
    setResult(null);

    try {
      const res = await fetch('/api/discount_calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart: {
            items: Items,
            totalPrice: 0
          },
          campaigns: campaigns
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cartTotal = Items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-800">
      <h1 className="text-3xl font-bold mb-8 text-center text-blue-700">🛒 Discount Module</h1>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* INVENTORY */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-bold mb-4 flex items-center">📦 Product Catalog</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.name}
                className="flex flex-col items-center justify-center border border-gray-200 p-4 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all active:scale-95"
              >
                <div className="text-4xl mb-2">
                  {p.category === 'Clothing' ? '👕' : p.category === 'Accessories' ? '🧢' : '🎧'}
                </div>
                <div className="font-bold text-sm">{p.name}</div>
                <div className="text-gray-500 text-xs">{p.category}</div>
                <div className="text-blue-600 font-bold mt-1">{p.price} ฿</div>
                <div className="flex items-center gap-2 w-full">
                  <input
                    type="number"
                    min="1"
                    value={getCatalogQty(p.name)}
                    onChange={(e) => setCatalogQuantities({ ...catalogQuantities, [p.name]: parseInt(e.target.value) || 1 })}
                    className="w-12 border border-gray-300 rounded text-center py-1 text-sm focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={() => addToCart(p, getCatalogQty(p.name))}
                    className="flex-1 bg-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white py-1 rounded text-sm font-bold transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CART & ACTIONS */}
        <div className="flex flex-col gap-6">

          {/* Cart Section */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold mb-4">🛍️ Your Cart</h2>
            {Items.length === 0 ? (
              <div className="text-gray-400 text-center py-4">Cart is empty</div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                {Items.map((item) => (
                  <div key={item.name} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                    <div>
                      <span className="font-bold">{item.name}</span>
                      <span className="text-xs text-gray-500 ml-2">x{item.quantity}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border bg-white rounded">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateCartQty(item.name, parseInt(e.target.value) || 1)}
                          className="w-12 text-center py-1 text-sm focus:outline-none rounded"
                        />
                        <span className="font-mono text-sm w-16 text-right">
                          {(item.price * item.quantity).toLocaleString()}
                        </span>
                        <button
                          onClick={() => removeFromCart(item.name)}
                          className="text-gray-400 hover:text-red-500 w-6 h-6 flex items-center justify-center rounded-full hover:bg-red-50 transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="border-t mt-4 pt-3 flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span>{cartTotal.toLocaleString()} THB</span>
            </div>
          </div>

          {/* Campaign Section */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100">
            <h2 className="text-xl font-bold mb-4 text-indigo-700">🎟️ Add Discount</h2>

            {/* Form Inputs */}
            <div className="flex flex-wrap gap-2 mb-4">
              <select value={campType} onChange={(e) => {
                const newType = e.target.value;
                setCampType(newType);

                if (newType === 'Coupon') setCampVal2('Fixed');
                else if (newType === 'On Top') setCampVal2('Points');

                setCampVal1('');
              }} className="border p-2 rounded bg-gray-50">
                <option value="Coupon">Coupon</option>
                <option value="On Top">On Top</option>
                <option value="Seasonal">Seasonal</option>
              </select>

              {/* Inputs based on Type */}
              {campType === 'Coupon' && (
                <>
                  <select onChange={(e) => setCampVal2(e.target.value)} className="border p-2 rounded">
                    <option value="Fixed">Fixed Amount</option>
                    <option value="Percent">Percentage</option>
                  </select>
                  <input
                    type="number" placeholder="Value"
                    value={campVal1} onChange={(e) => setCampVal1(e.target.value)}
                    className="border p-2 rounded w-24"
                  />
                </>
              )}

              {campType === 'On Top' && (
                <>
                  <select onChange={(e) => setCampVal2(e.target.value)} className="border p-2 rounded">
                    <option value="Points">Use Points</option>
                    <option value="Clothing">Clothing %</option>
                    <option value="Accessories">Accessories %</option>
                    <option value="Electronics">Electronics %</option>
                  </select>
                  <input
                    type="number" placeholder="Value"
                    value={campVal1} onChange={(e) => setCampVal1(e.target.value)}
                    className="border p-2 rounded w-24"
                  />
                </>
              )}

              {campType === 'Seasonal' && (
                <>
                  <input type="number" placeholder="Every X THB" value={campVal1} onChange={(e) => setCampVal1(e.target.value)} className="border p-2 rounded w-32" />
                  <input type="number" placeholder="Discount Y THB" value={campVal3} onChange={(e) => setCampVal3(e.target.value)} className="border p-2 rounded w-36" />
                </>
              )}

              <button onClick={addCampaign} disabled={!campVal1 || (campType === 'Seasonal' && !campVal3)} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 font-bold">+</button>
            </div>

            {/* Active Campaigns List */}
            <div className="flex flex-wrap gap-2">
              {campaigns.map((c: any, i) => (
                <div key={i} className="bg-indigo-50 text-indigo-800 px-3 py-1 rounded-full text-sm flex items-center gap-2 border border-indigo-200">
                  <span>
                    {c.CampaignCategory === 'Seasonal' ? (
                      `Seasonal: Every ${c.every} ฿ Discount ${c.discount} ฿`
                    ) : (
                      <>
                        {c.CampaignCategory}
                        {c.amount ? `: ${c.amount} ฿` : ''}
                        {c.percentage ? `: ${c.percentage} %` : ''}
                        {c.customerPoints ? `: ${c.customerPoints} Pts` : ''}
                      </>
                    )}
                  </span>
                  <button onClick={() => removeCampaign(i)} className="hover:text-red-600 font-bold">×</button>
                </div>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={calculateDiscount}
            disabled={loading || Items.length === 0}
            className={`w-full py-4 rounded-xl text-xl font-bold text-white shadow-lg transition-all ${loading || Items.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 hover:scale-[1.02]'
              }`}
          >
            {loading ? 'Calculating...' : '🚀 CALCULATE FINAL PRICE'}
          </button>

          {/* Error Message */}
          {errorMsg && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-sm">
              <p className="font-bold">Error:</p>
              <p>{errorMsg}</p>
            </div>
          )}

          {/* Result Receipt */}
          {result && (
            <div className="bg-gray-900 text-white p-6 rounded-xl shadow-2xl animate-fade-in">
              <h2 className="text-2xl font-bold mb-4 border-b border-gray-700 pb-2">🧾 Receipt</h2>

              <div className="space-y-3 font-mono">
                {result.breakdown && result.breakdown.length > 0 ? (
                  result.breakdown.map((line: string, i: number) => (
                    <div key={i} className="text-yellow-400 flex justify-between">
                      <span>{line.split(':')[0]}</span>
                      <span>{line.split(':')[1]}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-500 italic">No discounts applied</div>
                )}

                <div className="border-t border-gray-700 my-4 pt-4 flex justify-between items-end">
                  <span className="text-gray-400 text-sm">Final Price</span>
                  <span className="text-4xl font-bold text-green-400">{result.finalPrice} ฿</span>
                </div>

                <div className="text-right text-sm text-gray-500">
                  You saved <span className="text-white">{result.totalDiscount} ฿</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}