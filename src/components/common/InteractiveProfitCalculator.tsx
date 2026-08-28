import React, { useState } from 'react';
import { Calculator, DollarSign, Percent, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { AffiliateCTA } from './AffiliateCTA';

export const InteractiveProfitCalculator: React.FC = () => {
  const [retailPrice, setRetailPrice] = useState<number>(36.00);
  const [shippingCharged, setShippingCharged] = useState<number>(0.00); // Free shipping model default
  const [podBaseCost, setPodBaseCost] = useState<number>(14.50);
  const [podShippingCost, setPodShippingCost] = useState<number>(5.99);
  const [etsyAdCost, setEtsyAdCost] = useState<number>(0.00); // Offsite ads or Etsy Ads

  // Preset templates for quick testing
  const applyPreset = (preset: 'desk-mat' | 'tshirt' | 'mug' | 'hoodie') => {
    switch (preset) {
      case 'desk-mat':
        setRetailPrice(36.00);
        setShippingCharged(0.00);
        setPodBaseCost(14.50);
        setPodShippingCost(6.00);
        break;
      case 'tshirt':
        setRetailPrice(26.00);
        setShippingCharged(0.00);
        setPodBaseCost(9.80);
        setPodShippingCost(4.75);
        break;
      case 'mug':
        setRetailPrice(18.00);
        setShippingCharged(0.00);
        setPodBaseCost(5.50);
        setPodShippingCost(6.20);
        break;
      case 'hoodie':
        setRetailPrice(48.00);
        setShippingCharged(0.00);
        setPodBaseCost(22.00);
        setPodShippingCost(7.50);
        break;
    }
  };

  // Calculations
  const grossRevenue = (Number(retailPrice) || 0) + (Number(shippingCharged) || 0);

  // Etsy Fees:
  // 1. Listing fee: $0.20
  const listingFee = 0.20;
  // 2. Transaction fee: 6.5% of total order (item + shipping)
  const transactionFee = grossRevenue * 0.065;
  // 3. Payment processing fee (US standard): 3% + $0.25
  const paymentProcessingFee = grossRevenue > 0 ? (grossRevenue * 0.03) + 0.25 : 0;
  // Total Etsy fee
  const totalEtsyFees = listingFee + transactionFee + paymentProcessingFee;

  // Fulfillment Costs:
  const totalFulfillmentCost = (Number(podBaseCost) || 0) + (Number(podShippingCost) || 0);

  // Total Expenses:
  const totalCost = totalEtsyFees + totalFulfillmentCost + (Number(etsyAdCost) || 0);

  // Net Profit & Margin:
  const netProfit = grossRevenue - totalCost;
  const netMarginPercent = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

  return (
    <div className="my-10 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
      <div className="bg-slate-900 text-white p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Interactive Print-on-Demand & Etsy Profit Calculator</h3>
              <p className="text-xs text-slate-300">Calculate actual net profit after Etsy fees, payment gateway, and Printify base fulfillment</p>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Quick Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset('desk-mat')}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            Desk Mat ($36)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('tshirt')}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            T-Shirt ($26)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('mug')}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            Ceramic Mug ($18)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('hoodie')}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            Heavyweight Hoodie ($48)
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Inputs */}
        <div className="lg:col-span-7 space-y-5">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            1. Pricing & Costs Input
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Etsy Listing Retail Price ($)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">$</span>
                <input
                  type="number"
                  step="0.50"
                  min="1"
                  value={retailPrice}
                  onChange={(e) => setRetailPrice(parseFloat(e.target.value) || 0)}
                  className="w-full pl-7 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-600 mt-1">What the buyer pays on Etsy</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Shipping Charged to Buyer ($)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">$</span>
                <input
                  type="number"
                  step="0.50"
                  min="0"
                  value={shippingCharged}
                  onChange={(e) => setShippingCharged(parseFloat(e.target.value) || 0)}
                  className="w-full pl-7 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-600 mt-1">$0.00 for Free Shipping</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Printify Product Base Cost ($)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">$</span>
                <input
                  type="number"
                  step="0.10"
                  min="0"
                  value={podBaseCost}
                  onChange={(e) => setPodBaseCost(parseFloat(e.target.value) || 0)}
                  className="w-full pl-7 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-600 mt-1">Provider item production price</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Printify Fulfillment Shipping ($)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">$</span>
                <input
                  type="number"
                  step="0.10"
                  min="0"
                  value={podShippingCost}
                  onChange={(e) => setPodShippingCost(parseFloat(e.target.value) || 0)}
                  className="w-full pl-7 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-600 mt-1">Postage cost to ship item</p>
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Estimated Ad Spend per Order ($) (Optional)
            </label>
            <div className="relative max-w-xs">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">$</span>
              <input
                type="number"
                step="0.50"
                min="0"
                value={etsyAdCost}
                onChange={(e) => setEtsyAdCost(parseFloat(e.target.value) || 0)}
                className="w-full pl-7 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-600 mt-1">Set to 0 if relying purely on organic Etsy search</p>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-5 bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
              2. Profit & Fee Summary
            </h4>

            {/* Key metric */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs mb-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Net Profit per Sale</span>
                <span className={`text-2xl font-black ${netProfit > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  ${netProfit.toFixed(2)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-100">
                <span>Profit Margin:</span>
                <span className={`font-bold ${netMarginPercent >= 30 ? 'text-emerald-700' : netMarginPercent > 0 ? 'text-amber-700' : 'text-rose-700'}`}>
                  {netMarginPercent.toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Breakdown table */}
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span>Gross Revenue:</span>
                <span className="font-semibold text-slate-900">${grossRevenue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span>Etsy Fees (Listing, 6.5% + 3% + $0.25):</span>
                <span className="text-rose-600">-${totalEtsyFees.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span>Printify Production Cost:</span>
                <span className="text-rose-600">-${Number(podBaseCost || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span>Printify Shipping Cost:</span>
                <span className="text-rose-600">-${Number(podShippingCost || 0).toFixed(2)}</span>
              </div>
              {etsyAdCost > 0 && (
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span>Ad Spend Allocation:</span>
                  <span className="text-rose-600">-${Number(etsyAdCost || 0).toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 text-center">
            <AffiliateCTA
              toolSlug="printify"
              trackingPlacement="calc-inline"
              variant="button-only"
              customButtonText="Test Real Item Margins on Printify"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
