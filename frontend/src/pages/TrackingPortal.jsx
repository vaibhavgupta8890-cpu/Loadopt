import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { Toast } from '../components/common/Toast';

export const TrackingPortal = () => {
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { t, translateStatus, translatePriority } = useLanguage();

  const handleSearch = async (searchQuery) => {
    const q = (searchQuery || query).trim();
    if (!q) return;

    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await api.trackShipmentOrTruck(q);
      setData(res);
    } catch (err) {
      setError(err.message || 'Tracking information not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSearch();
  };

  const handleQuickChip = (val) => {
    setQuery(val);
    handleSearch(val);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Search Header Card */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('tracking.title')}</h2>
        <p className="text-xs text-slate-500 max-w-lg mx-auto mt-1 mb-6">{t('tracking.subtitle')}</p>

        {/* Input Bar */}
        <form onSubmit={handleFormSubmit} className="max-w-xl mx-auto relative flex items-center" dir="ltr">
          <input
            type="text"
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('tracking.placeholder')}
            className="w-full pl-4 pr-28 py-3.5 text-sm rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 shadow-xs placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            <span>{t('tracking.trackBtn')}</span>
          </button>
        </form>

        {/* Quick Example Chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-400 text-[11px]">{t('tracking.quickTry')}</span>
          {['1', '2', '3', 'TRK-1', 'TRK-2'].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleQuickChip(chip)}
              dir="ltr"
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[11px] font-semibold transition cursor-pointer"
            >
              {chip.startsWith('TRK') ? chip : `#${chip}`}
            </button>
          ))}
        </div>
      </div>

      {/* Error Banner */}
      {error && <Toast type="error" message={error} onClose={() => setError('')} />}

      {/* RESULTS DISPLAY */}
      {data && data.type === 'PACKAGE' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-6 p-6">
          {/* Header Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {t('tracking.consignmentTracking', { id: data.package.package_id })}
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">{data.package.description}</h3>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider self-start sm:self-auto ${
                data.package.status === 'ASSIGNED'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : data.package.status === 'DELIVERED'
                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {t('tracking.statusPrefix')} {translateStatus(data.package.status)}
            </span>
          </div>

          {/* Delivery Timeline Sequence */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 py-2">
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-emerald-700 uppercase">{t('tracking.stage1')}</span>
              <p className="text-xs font-bold text-slate-900 mt-1">{t('tracking.orderReceived')}</p>
              <span className="text-[10px] text-slate-500 mt-1">{t('tracking.loggedIn')}</span>
            </div>

            <div
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                data.truck ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <span className="text-[10px] font-bold text-blue-700 uppercase">{t('tracking.stage2')}</span>
              <p className="text-xs font-bold text-slate-900 mt-1">
                {data.truck ? t('tracking.assignedTo', { number: data.truck.truck_number }) : t('tracking.awaitingAssignment')}
              </p>
              <span className="text-[10px] text-slate-500 mt-1">
                {data.truck ? t('tracking.loadOrder', { order: data.delivery?.loading_order || 1 }) : t('tracking.pendingAlloc')}
              </span>
            </div>

            <div
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                data.truck ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <span className="text-[10px] font-bold text-purple-700 uppercase">{t('tracking.stage3')}</span>
              <p className="text-xs font-bold text-slate-900 mt-1">
                {data.truck ? t('tracking.scheduledStop', { stop: data.delivery?.stop_number || 1 }) : t('tracking.routePending')}
              </p>
              <span className="text-[10px] text-slate-500 mt-1">
                {data.delivery ? t('tracking.approxTransit', { km: data.delivery.estimated_distance_km }) : t('tracking.enRoute')}
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase">{t('tracking.stage4')}</span>
              <p className="text-xs font-bold text-slate-900 mt-1">{t('tracking.finalDest')}</p>
              <span className="text-[10px] text-slate-500 mt-1 truncate">{data.package.destination}</span>
            </div>
          </div>

          {/* Assigned Truck & Transit Details */}
          {data.truck ? (
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('tracking.assignedVehicle')}</span>
                <div className="mt-2">
                  <h4 className="text-sm font-bold text-slate-900">{data.truck.truck_number}</h4>
                  <p className="text-xs text-slate-500">{data.truck.truck_model}</p>
                </div>
                <div className="mt-3 text-xs text-slate-600 space-y-1">
                  <p>
                    <strong>{t('tracking.originDepot')}</strong> {data.truck.starting_location}
                  </p>
                  <p>
                    <strong>{t('tracking.vehicleStatus')}</strong>{' '}
                    <span className="text-emerald-700 font-semibold">{translateStatus(data.truck.status)}</span>
                  </p>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('tracking.deliveryDetails')}</span>
                <div className="mt-2 space-y-2 text-xs text-slate-700">
                  <div>
                    <strong>{t('tracking.destination')}</strong> {data.package.destination}
                  </div>
                  <div>
                    <strong>{t('tracking.cargoWeight')}</strong> <span dir="ltr">{data.package.weight_kg} kg</span>
                  </div>
                  <div>
                    <strong>{t('tracking.volume')}</strong> <span dir="ltr">{data.package.volume_m3.toFixed(3)} m³</span>
                  </div>
                  <div>
                    <strong>{t('tracking.priorityTier')}</strong> {translatePriority(data.package.priority)}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
              {t('tracking.pendingWarehouse')}
            </div>
          )}
        </div>
      )}

      {/* RESULTS DISPLAY: TRUCK SEARCH */}
      {data && data.type === 'TRUCK' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-6 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {t('tracking.fleetVehicleStatus', { number: data.truck.truck_number })}
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">{data.truck.truck_model}</h3>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider self-start sm:self-auto ${
                data.truck.status === 'AVAILABLE'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {t('tracking.vehiclePrefix')} {translateStatus(data.truck.status)}
            </span>
          </div>

          {/* Route Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] text-slate-500 font-bold uppercase">{t('tracking.routeOrigin')}</span>
              <p className="text-xs font-bold text-slate-900 mt-1 truncate">{data.route.source}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] text-slate-500 font-bold uppercase">{t('tracking.totalDistance')}</span>
              <p className="text-xs font-bold text-blue-600 mt-1" dir="ltr">{data.route.total_distance_km} km</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] text-slate-500 font-bold uppercase">{t('tracking.assignedPackages')}</span>
              <p className="text-xs font-bold text-emerald-600 mt-1">
                {t('tracking.itemsCount', { count: data.truck.total_assigned_packages })}
              </p>
            </div>
          </div>

          {/* Delivery Stops */}
          {data.route.stops?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">{t('tracking.stopsSeq')}</h4>
              <div className="flex flex-wrap items-center gap-2">
                {data.route.stops.map((stop, i) => (
                  <React.Fragment key={stop.destination}>
                    <span className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                        {stop.stop_number}
                      </span>
                      <span>{stop.destination}</span>
                    </span>
                    {i < data.route.stops.length - 1 && <span className="text-slate-400 text-xs">&rarr;</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Packages on Board */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              {t('tracking.manifestTitle', { count: data.manifest.length })}
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase">
                  <tr>
                    <th className="py-2.5 px-3">{t('tracking.cols.pkgId')}</th>
                    <th className="py-2.5 px-3">{t('tracking.cols.desc')}</th>
                    <th className="py-2.5 px-3">{t('tracking.cols.dest')}</th>
                    <th className="py-2.5 px-3">{t('tracking.cols.weight')}</th>
                    <th className="py-2.5 px-3">{t('tracking.cols.priority')}</th>
                    <th className="py-2.5 px-3">{t('tracking.cols.status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {data.manifest.map((p) => (
                    <tr key={p.package_id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">#{p.package_id}</td>
                      <td className="py-2.5 px-3 text-slate-800">{p.description}</td>
                      <td className="py-2.5 px-3">{p.destination}</td>
                      <td className="py-2.5 px-3 font-mono" dir="ltr">{p.weight_kg} kg</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            p.priority === 'HIGH'
                              ? 'bg-rose-100 text-rose-700'
                              : p.priority === 'MEDIUM'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {translatePriority(p.priority)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-emerald-700 font-semibold">{translateStatus(p.status)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
