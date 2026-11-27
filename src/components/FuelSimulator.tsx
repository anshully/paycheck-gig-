import React, { useState, useEffect } from 'react';
import { Fuel, Gauge, Zap } from 'lucide-react';

interface FuelSimulatorProps {
  fuelPrice: number;
  mileage: number;
  onFuelPriceChange: (val: number) => void;
  onMileageChange: (val: number) => void;
}

export const FuelSimulator: React.FC<FuelSimulatorProps> = ({
  fuelPrice,
  mileage,
  onFuelPriceChange,
  onMileageChange,
}) => {
  const [isRecalculating, setIsRecalculating] = useState(false);

  // Trigger brief recalculating pulse whenever values change
  useEffect(() => {
    setIsRecalculating(true);
    const timer = setTimeout(() => setIsRecalculating(false), 380);
    return () => clearTimeout(timer);
  }, [fuelPrice, mileage]);

  const costPerKm = mileage > 0 ? (fuelPrice / mileage).toFixed(2) : '0.00';

  // Quick preset buttons for common vehicle types in India
  const handleQuickPreset = (type: 'ev' | 'splendor' | 'auto' | 'car') => {
    switch (type) {
      case 'ev':
        // EV: effective cost roughly equivalent to high mileage or low price
        onMileageChange(65);
        onFuelPriceChange(85);
        break;
      case 'splendor':
        // Hero Splendor / 100cc: ~55 km/L
        onMileageChange(55);
        onFuelPriceChange(105);
        break;
      case 'auto':
        // CNG / Petrol Bajaj Auto: ~28 km/L
        onMileageChange(28);
        onFuelPriceChange(105);
        break;
      case 'car':
        // WagonR / Dzire Cab: ~18 km/L
        onMileageChange(18);
        onFuelPriceChange(105);
        break;
    }
  };

  return (
    <div className="telemetry-card rounded-xl p-4 border border-[#1E293B]">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#1E293B]">
        <div className="flex items-center space-x-2">
          <Fuel className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
            Fuel & Net Simulator
          </h3>
        </div>

        {/* Micro-indicator */}
        <div className="flex items-center space-x-1.5">
          {isRecalculating ? (
            <span className="text-[10px] font-mono text-sky-400 flex items-center space-x-1 animate-pulse">
              <Zap className="w-3 h-3 text-sky-400" />
              <span>Recalculating Fuel & Net...</span>
            </span>
          ) : (
            <span className="text-[10px] font-mono text-emerald-400 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Telemetry Synced</span>
            </span>
          )}
        </div>
      </div>

      {/* Quick vehicle profile pills */}
      <div className="mb-4">
        <div className="text-[10px] font-mono uppercase text-slate-400 mb-1.5 flex items-center justify-between">
          <span>Vehicle Benchmark Preset:</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => handleQuickPreset('splendor')}
            className={`px-1.5 py-1 rounded text-[10px] font-mono text-center border transition-all ${
              mileage === 55
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-[#0A0F1D] text-slate-400 hover:text-slate-200 border-[#1E293B]'
            }`}
          >
            2W Bike (55)
          </button>
          <button
            type="button"
            onClick={() => handleQuickPreset('auto')}
            className={`px-1.5 py-1 rounded text-[10px] font-mono text-center border transition-all ${
              mileage === 28
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-[#0A0F1D] text-slate-400 hover:text-slate-200 border-[#1E293B]'
            }`}
          >
            Auto (28)
          </button>
          <button
            type="button"
            onClick={() => handleQuickPreset('car')}
            className={`px-1.5 py-1 rounded text-[10px] font-mono text-center border transition-all ${
              mileage === 18
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-[#0A0F1D] text-slate-400 hover:text-slate-200 border-[#1E293B]'
            }`}
          >
            Cab (18)
          </button>
          <button
            type="button"
            onClick={() => handleQuickPreset('ev')}
            className={`px-1.5 py-1 rounded text-[10px] font-mono text-center border transition-all ${
              mileage === 65
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : 'bg-[#0A0F1D] text-slate-400 hover:text-slate-200 border-[#1E293B]'
            }`}
          >
            EV Eco (65)
          </button>
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-4">
        {/* Fuel Price Slider */}
        <div>
          <div className="flex justify-between items-center text-xs font-mono mb-1.5">
            <span className="text-slate-400">Petrol / Fuel Price:</span>
            <span className="font-bold text-amber-400 tabular-nums bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              ₹{fuelPrice}/L
            </span>
          </div>
          <input
            type="range"
            min={80}
            max={130}
            step={1}
            value={fuelPrice}
            onChange={(e) => onFuelPriceChange(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-600 mt-1">
            <span>₹80/L</span>
            <span>Default: ₹105</span>
            <span>₹130/L</span>
          </div>
        </div>

        {/* Mileage Slider */}
        <div>
          <div className="flex justify-between items-center text-xs font-mono mb-1.5">
            <span className="text-slate-400">Vehicle Mileage:</span>
            <span className="font-bold text-sky-400 tabular-nums bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
              {mileage} km/L
            </span>
          </div>
          <input
            type="range"
            min={15}
            max={65}
            step={1}
            value={mileage}
            onChange={(e) => onMileageChange(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-600 mt-1">
            <span>15 km/L (Cab)</span>
            <span>Default: 45</span>
            <span>65 km/L (EV/Bike)</span>
          </div>
        </div>
      </div>

      {/* Readout of Fuel Cost per km */}
      <div className="mt-4 p-2.5 bg-[#0A0F1D] rounded-lg border border-[#1E293B] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Gauge className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-mono text-slate-300">Fuel Cost Per Km:</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-mono font-bold text-amber-300 tabular-nums">
            ₹{costPerKm}
          </span>
          <span className="text-[10px] font-mono text-slate-500 ml-1">/ km</span>
        </div>
      </div>
    </div>
  );
};
