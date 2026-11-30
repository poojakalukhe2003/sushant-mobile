import React from 'react';
import { PhoneProduct } from '../types';

export const PhoneVisualMockup: React.FC<{ phone: PhoneProduct }> = ({ phone }) => {
  const isApple = phone.brand === 'Apple';
  const isOnePlus = phone.brand === 'OnePlus';

  return (
    <div
      className={`relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${phone.accentGradient} p-4 border border-white/10`}
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-orange-500/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-sky-500/15 blur-2xl" />

      {/* Stylized Smartphone Back & Screen Silhouette */}
      <div className="relative flex items-center gap-3">
        <div className="relative h-32 w-18 rounded-2xl border-2 border-white/25 bg-slate-950/90 p-2 shadow-2xl">
          {isApple && (
            <div className="grid h-8 w-8 grid-cols-2 gap-1 rounded-lg border border-white/15 bg-black/70 p-1">
              <div className="rounded-full border border-slate-500 bg-slate-900" />
              <div className="rounded-full border border-slate-500 bg-slate-900" />
              <div className="rounded-full border border-slate-500 bg-slate-900" />
              <div className="m-auto h-1.5 w-1.5 rounded-full bg-amber-200/80" />
            </div>
          )}
          {isOnePlus && (
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/80">
              <div className="grid grid-cols-2 gap-1">
                <div className="h-2 w-2 rounded-full bg-slate-700" />
                <div className="h-2 w-2 rounded-full bg-slate-700" />
                <div className="h-2 w-2 rounded-full bg-slate-700" />
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
              </div>
            </div>
          )}
          {!isApple && !isOnePlus && (
            <div className="flex flex-col gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full border border-slate-400 bg-slate-900" />
              <div className="h-2.5 w-2.5 rounded-full border border-slate-400 bg-slate-900" />
              <div className="h-2.5 w-2.5 rounded-full border border-slate-400 bg-slate-900" />
            </div>
          )}

          <div className="absolute right-2 bottom-2 left-2 text-center text-[7px] font-bold tracking-widest text-white/40 uppercase">
            {phone.brand}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-left">
          <span className="inline-flex w-fit items-center rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200 backdrop-blur">
            {phone.storage}
          </span>
          <span className="text-[11px] font-medium text-slate-300">{phone.color}</span>
          {phone.batteryHealth !== undefined && (
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/25">
              Battery {phone.batteryHealth}%
            </span>
          )}
        </div>
      </div>

      {phone.stock <= 2 && phone.stock > 0 && (
        <span className="absolute top-2.5 right-2.5 rounded-full bg-orange-500/90 px-2 py-0.5 text-[10px] font-bold text-white shadow">
          Only {phone.stock} left
        </span>
      )}
    </div>
  );
};
