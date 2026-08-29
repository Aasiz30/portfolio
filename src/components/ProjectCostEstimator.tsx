import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

export const ProjectCostEstimator: React.FC = () => {
  const [projectType, setProjectType] = useState<string>('fullstack');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['auth', 'cms']);
  const [designLevel, setDesignLevel] = useState<string>('bespoke');
  const [timelineSpeed, setTimelineSpeed] = useState<string>('standard');

  const basePrices: Record<string, { price: number; weeks: number; label: string }> = {
    landing: { price: 1200, weeks: 1.5, label: 'High-Impact Marketing Landing' },
    frontend: { price: 2000, weeks: 3, label: 'Custom Frontend / Web App UI' },
    fullstack: { price: 3200, weeks: 5, label: 'Complete Full-Stack SaaS Platform' },
    ecommerce: { price: 3000, weeks: 4, label: 'Headless E-Commerce Storefront' },
  };

  const featureOptions: { id: string; label: string; price: number; weeks: number }[] = [
    { id: 'auth', label: 'User Auth & Role-Based Permissions', price: 450, weeks: 0.5 },
    { id: 'payment', label: 'Stripe Payments / Subscriptions', price: 550, weeks: 0.5 },
    { id: 'ai', label: 'AI Model Integration (LLM/Vision)', price: 700, weeks: 1 },
    { id: 'cms', label: 'Headless CMS (Sanity/Strapi)', price: 400, weeks: 0.5 },
    { id: 'realtime', label: 'Real-Time WebSockets / Chat', price: 600, weeks: 0.8 },
    { id: 'analytics', label: 'Custom Analytics & PDF Reports', price: 400, weeks: 0.4 },
  ];

  const designMultipliers: Record<string, { multiplier: number; label: string }> = {
    standard: { multiplier: 1.0, label: 'Clean Functional UI' },
    bespoke: { multiplier: 1.25, label: 'Bespoke Dark Editorial Aesthetics' },
  };

  const urgencyMultipliers: Record<string, { multiplier: number; label: string }> = {
    standard: { multiplier: 1.0, label: 'Standard Delivery Pace' },
    express: { multiplier: 1.3, label: 'Priority Rush (Fast-track)' },
  };

  const toggleFeature = (id: string) => {
    if (selectedFeatures.includes(id)) {
      setSelectedFeatures(selectedFeatures.filter((f) => f !== id));
    } else {
      setSelectedFeatures([...selectedFeatures, id]);
    }
  };

  // Calculate totals
  const base = basePrices[projectType] || basePrices.fullstack;
  const featuresTotal = selectedFeatures.reduce((acc, featId) => {
    const f = featureOptions.find((item) => item.id === featId);
    return acc + (f ? f.price : 0);
  }, 0);

  const featuresWeeks = selectedFeatures.reduce((acc, featId) => {
    const f = featureOptions.find((item) => item.id === featId);
    return acc + (f ? f.weeks : 0);
  }, 0);

  const subtotal = (base.price + featuresTotal) * (designMultipliers[designLevel]?.multiplier || 1);
  const finalPrice = Math.round(subtotal * (urgencyMultipliers[timelineSpeed]?.multiplier || 1));
  const estimatedWeeks = Math.max(1, Math.round((base.weeks + featuresWeeks) * (timelineSpeed === 'express' ? 0.75 : 1.0)));

  return (
    <div id="cost-estimator" className="p-8 sm:p-12 bg-[#111111] border border-white/10 relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/10 pb-8 mb-8">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Project Calculator
            </span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Estimate Scope & Investment
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-light">
            Configure technical parameters for an instant baseline estimate.
          </p>
        </div>

        <div className="bg-black border border-[#0066FF]/40 p-5 text-right shrink-0 min-w-[220px]">
          <div className="text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-400">
            Estimated Cost
          </div>
          <div className="text-3xl font-display font-black text-[#0066FF] mt-0.5">
            ${finalPrice.toLocaleString()} <span className="text-[11px] font-mono text-zinc-400 font-normal">USD</span>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mt-1">
            Timeline: ~{estimatedWeeks} {estimatedWeeks === 1 ? 'week' : 'weeks'}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {/* Step 1: Project Archetype */}
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-3">
            01 // Select Core Project Archetype
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Object.entries(basePrices).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setProjectType(key)}
                className={`p-4 text-left border transition-all cursor-pointer ${
                  projectType === key
                    ? 'border-[#0066FF] bg-blue-500/10 text-white'
                    : 'border-white/10 bg-black/60 text-zinc-400 hover:border-white/20 hover:text-white'
                }`}
              >
                <div className="text-xs uppercase font-bold text-white mb-1">
                  {item.label}
                </div>
                <div className="text-[11px] font-mono text-[#0066FF]">
                  Base from ${item.price.toLocaleString()}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Features Checklist */}
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-3">
            02 // Add Technical Features & Modules
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {featureOptions.map((feat) => {
              const isSelected = selectedFeatures.includes(feat.id);
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => toggleFeature(feat.id)}
                  className={`p-3.5 text-left border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-[#0066FF] bg-blue-500/10 text-white'
                      : 'border-white/10 bg-black/60 text-zinc-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-xs uppercase font-medium text-white">
                      {feat.label}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400">
                      +${feat.price} USD
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-[#0066FF] bg-[#0066FF] text-white' : 'border-white/20'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Design & Urgency Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          {/* Design Tier */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-3">
              03 // Design Standard
            </label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(designMultipliers).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDesignLevel(key)}
                  className={`p-3 text-left border text-xs uppercase font-medium transition-all cursor-pointer ${
                    designLevel === key
                      ? 'border-[#0066FF] bg-blue-500/10 text-white font-bold'
                      : 'border-white/10 bg-black/60 text-zinc-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {val.label}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline Speed */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-3">
              04 // Timeline Velocity
            </label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(urgencyMultipliers).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTimelineSpeed(key)}
                  className={`p-3 text-left border text-xs uppercase font-medium transition-all cursor-pointer ${
                    timelineSpeed === key
                      ? 'border-[#0066FF] bg-blue-500/10 text-white font-bold'
                      : 'border-white/10 bg-black/60 text-zinc-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {val.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit & Inquire CTA */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-zinc-400 font-mono">
            *Final contract price confirmed following initial discovery call.
          </div>

          <Link
            to={`/contact?service=${encodeURIComponent(base.label)}&budget=${finalPrice}`}
            className="w-full sm:w-auto bg-[#0066FF] text-white px-8 py-3.5 text-[10px] uppercase tracking-[0.2em] font-mono font-bold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
          >
            <span>Book Scope with This Estimate</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
