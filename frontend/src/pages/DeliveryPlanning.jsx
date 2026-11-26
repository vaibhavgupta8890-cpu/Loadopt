import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { RouteWaypointFlow } from '../components/delivery/RouteWaypointFlow';
import { DispatchManifestModal } from '../components/delivery/DispatchManifestModal';

export const DeliveryPlanning = () => {
  const [trucks, setTrucks] = useState([]);
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [optResult, setOptResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isManifestOpen, setIsManifestOpen] = useState(false);

  const { t } = useLanguage();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const tList = await api.getTrucks();
        setTrucks(tList);
        if (tList.length > 0) {
          setSelectedTruckId(tList[0].truck_id);
        }

        const opt = await api.runOptimization();
        setOptResult(opt);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const activeTruckLoad = optResult?.trucks?.find((tr) => tr.truck_id === parseInt(selectedTruckId));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">{t('delivery.title')}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{t('delivery.subtitle')}</p>
        </div>

        {/* Truck Selector */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-700">{t('delivery.selectVehicle')}</label>
          <select
            value={selectedTruckId}
            onChange={(e) => setSelectedTruckId(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none font-bold text-slate-800 cursor-pointer shadow-xs"
          >
            {trucks.map((tr) => (
              <option key={tr.truck_id} value={tr.truck_id}>
                {tr.truck_number} ({tr.truck_model})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Engineering Disclosure Note */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
        <span className="font-bold text-slate-800">{t('delivery.methodologyTitle')}</span>{' '}
        {t('delivery.methodologyBody')}
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
          {t('delivery.loading')}
        </div>
      ) : activeTruckLoad ? (
        <div className="space-y-6">
          {/* Route Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('delivery.kpi.totalDist')}</span>
              <p className="text-2xl font-black text-blue-600 mt-1" dir="ltr">
                {activeTruckLoad.total_route_distance_km} km
              </p>
              <span className="text-[11px] text-slate-400">{t('delivery.kpi.haversine')}</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('delivery.kpi.stops')}</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {t('delivery.kpi.stopsCount', { count: activeTruckLoad.delivery_stops.length })}
              </p>
              <span className="text-[11px] text-slate-400">{t('delivery.kpi.waypoints')}</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('delivery.kpi.consignments')}</span>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                {activeTruckLoad.assigned_packages.length}
              </p>
              <span className="text-[11px] text-slate-400">{t('delivery.kpi.onBoard')}</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('delivery.kpi.transitTime')}</span>
              <p className="text-2xl font-black text-purple-600 mt-1">
                {t('delivery.kpi.hrsVal', {
                  hrs: (activeTruckLoad.total_route_distance_km / 50.0 + activeTruckLoad.delivery_stops.length * 0.5).toFixed(1),
                })}
              </p>
              <span className="text-[11px] text-slate-400">{t('delivery.kpi.speedNote')}</span>
            </div>
          </div>

          {/* Visual Route Transit Stepper Flow */}
          <RouteWaypointFlow
            truck={activeTruckLoad}
            onPrintManifest={() => setIsManifestOpen(true)}
          />

          {/* Delivery Manifest Table */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {t('delivery.manifestTable.title')}
              </h3>
              <button
                onClick={() => setIsManifestOpen(true)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                {t('delivery.manifestTable.printBtn')}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">{t('delivery.manifestTable.cols.seq')}</th>
                    <th className="py-2.5 px-3">{t('delivery.manifestTable.cols.dest')}</th>
                    <th className="py-2.5 px-3">{t('delivery.manifestTable.cols.legDist')}</th>
                    <th className="py-2.5 px-3">{t('delivery.manifestTable.cols.consignments')}</th>
                    <th className="py-2.5 px-3">{t('delivery.manifestTable.cols.status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {activeTruckLoad.delivery_stops.map((stop) => (
                    <tr key={stop.destination} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {t('delivery.manifestTable.stopPrefix', { num: stop.stop_number })}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{stop.destination}</td>
                      <td className="py-2.5 px-3 font-mono" dir="ltr">
                        {stop.estimated_leg_distance_km ?? stop.distance_from_previous_km ?? 0} km
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {t('delivery.manifestTable.packagesCount', { count: stop.package_count })}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          {t('delivery.manifestTable.scheduled')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center text-slate-400 text-xs bg-white rounded-2xl border border-slate-200">
          {t('delivery.empty')}
        </div>
      )}

      {/* Official Dispatch Manifest Modal */}
      <DispatchManifestModal
        isOpen={isManifestOpen}
        onClose={() => setIsManifestOpen(false)}
        truck={activeTruckLoad}
      />
    </div>
  );
};
