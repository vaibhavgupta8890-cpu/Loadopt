import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

export const RouteWaypointFlow = ({ truck, onPrintManifest }) => {
  const { t } = useLanguage();
  if (!truck) return null;

  const stops = truck.delivery_stops || [];
  const packages = truck.assigned_packages || [];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
      {/* Route Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">
            {t('delivery.flow.title', { number: truck.truck_number })}
          </h3>
          <p className="text-xs text-slate-500">
            {t('delivery.flow.sub', { count: stops.length })}
          </p>
        </div>

        <button
          onClick={onPrintManifest}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          {t('delivery.flow.exportBtn')}
        </button>
      </div>

      {/* Interactive Transit Stepper Flow */}
      <div className="relative">
        {/* Origin / Starting Hub Card */}
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-[10px] shadow-md shadow-slate-900/20 ring-4 ring-slate-100">
              {t('delivery.flow.hub')}
            </div>
            <div className="w-0.5 h-16 bg-gradient-to-b from-slate-900 to-blue-500 my-1" />
          </div>

          <div className="flex-1 pb-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                  {t('delivery.flow.originBadge')}
                </span>
                <h4 className="text-sm font-extrabold text-slate-900">{t('delivery.flow.originTitle')}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{t('delivery.flow.originCoords')}</p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold">
                {t('delivery.flow.tripStart')}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Stops */}
        {stops.map((stop, index) => {
          const isLast = index === stops.length - 1;
          const stopPackages = packages.filter((p) => p.destination === stop.destination);

          return (
            <div key={stop.destination} className="flex items-start gap-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-blue-500/20 ring-4 ring-blue-50">
                  {stop.stop_number}
                </div>
                {!isLast && (
                  <div className="w-0.5 h-20 bg-gradient-to-b from-blue-500 to-blue-400 my-1" />
                )}
                {isLast && (
                  <div className="w-0.5 h-12 bg-dashed border-s-2 border-emerald-400 my-1" />
                )}
              </div>

              <div className="flex-1 pb-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-xs transition">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          {t('delivery.flow.stopBadge', { num: stop.stop_number })}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700">
                          {t('delivery.flow.parcelsToUnload', { count: stop.package_count })}
                        </span>
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900 mt-0.5">
                        {stop.destination}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t('delivery.flow.coords', {
                          lat: stop.latitude.toFixed(4),
                          lon: stop.longitude.toFixed(4),
                        })}
                      </p>
                    </div>

                    <div className="text-end">
                      <div className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-xl font-mono text-xs font-bold" dir="ltr">
                        +{stop.estimated_leg_distance_km ?? stop.distance_from_previous_km ?? 0} km
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        {t('delivery.flow.legNote')}
                      </div>
                    </div>
                  </div>

                  {/* Parcels dropped at this stop */}
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {t('delivery.flow.cargoDischarged')}
                    </span>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {stopPackages.map((pkg) => (
                        <div
                          key={pkg.package_id}
                          className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg text-xs"
                        >
                          <span className="font-bold text-slate-800">#{pkg.package_id}</span>
                          <span className="text-slate-600 truncate max-w-[120px]">{pkg.description}</span>
                          <span className="text-slate-400 font-mono" dir="ltr">({pkg.weight_kg}kg)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Final Completion Waypoint */}
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-[10px] shadow-md shadow-emerald-500/20 ring-4 ring-emerald-50">
              {t('delivery.flow.end')}
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  {t('delivery.flow.missionBadge')}
                </span>
                <h4 className="text-sm font-extrabold text-emerald-950">{t('delivery.flow.allDispatched')}</h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  {t('delivery.flow.totalJourney', { km: truck.total_route_distance_km })}
                </p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold">
                {t('delivery.flow.routeClosed')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
