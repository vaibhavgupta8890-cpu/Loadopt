import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ProgressBar } from '../components/common/ProgressBar';
import { Toast } from '../components/common/Toast';
import { CargoBayVisualizer } from '../components/optimization/CargoBayVisualizer';

export const OptimizationView = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Algorithm configuration sliders
  const [priorityWeight, setPriorityWeight] = useState(1.5);
  const [destinationAffinityWeight, setDestinationAffinityWeight] = useState(1.0);
  const [utilizationBalanceWeight, setUtilizationBalanceWeight] = useState(1.0);
  const [activeTab, setActiveTab] = useState('cargo_bay'); // 'cargo_bay' | 'assignments' | 'loading_order' | 'unassigned'

  const { canModify } = useAuth();
  const { t, translatePriority } = useLanguage();
  const navigate = useNavigate();

  // Try auto-loading existing assignments on initial mount
  useEffect(() => {
    const checkExisting = async () => {
      try {
        const metrics = await api.getDashboardMetrics();
        if (metrics.assigned_packages > 0) {
          const data = await api.runOptimization({
            priority_weight: 1.5,
            destination_affinity_weight: 1.0,
            utilization_balance_weight: 1.0,
          });
          setResult(data);
        }
      } catch {
        // Silently ignore if not initialized
      }
    };
    checkExisting();
  }, []);

  const handleRunOptimization = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await api.runOptimization({
        priority_weight: parseFloat(priorityWeight),
        destination_affinity_weight: parseFloat(destinationAffinityWeight),
        utilization_balance_weight: parseFloat(utilizationBalanceWeight),
      });
      setResult(data);
      setSuccess(
        t('optimization.optSuccess', {
          assigned: data.assigned_packages_count,
          total: data.total_packages,
          trucks: data.trucks.length,
        })
      );
    } catch (err) {
      setError(err.message || 'Optimization failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm(t('optimization.confirmReset'))) {
      return;
    }
    setResetting(true);
    try {
      await api.resetAssignments();
      setResult(null);
      setSuccess(t('optimization.resetSuccess'));
    } catch (err) {
      setError(err.message || 'Failed to reset assignments.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Optimization Trigger */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">{t('optimization.title')}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{t('optimization.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canModify && (
            <button
              onClick={handleReset}
              disabled={resetting || loading}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            >
              {resetting ? t('optimization.resetting') : t('optimization.resetLoads')}
            </button>
          )}

          {canModify ? (
            <button
              onClick={handleRunOptimization}
              disabled={loading}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? t('optimization.running') : t('optimization.runEngine')}
            </button>
          ) : (
            <div className="text-xs text-slate-500 px-3 py-2 bg-slate-100 rounded-xl">
              {t('optimization.viewerDisabled')}
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && <Toast type="error" message={error} onClose={() => setError('')} />}
      {success && <Toast type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Algorithm Tuning Accordion / Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            {t('optimization.tuning.title')}
          </div>
          <span className="text-[11px] font-mono text-slate-400">{t('optimization.tuning.version')}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div>
            <div className="flex justify-between text-xs font-medium mb-1.5">
              <span className="text-slate-700">{t('optimization.tuning.priorityLabel')}</span>
              <span className="font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{priorityWeight}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={priorityWeight}
              onChange={(e) => setPriorityWeight(e.target.value)}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-1">{t('optimization.tuning.priorityDesc')}</p>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1.5">
              <span className="text-slate-700">{t('optimization.tuning.affinityLabel')}</span>
              <span className="font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{destinationAffinityWeight}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={destinationAffinityWeight}
              onChange={(e) => setDestinationAffinityWeight(e.target.value)}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-1">{t('optimization.tuning.affinityDesc')}</p>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1.5">
              <span className="text-slate-700">{t('optimization.tuning.tightnessLabel')}</span>
              <span className="font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{utilizationBalanceWeight}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={utilizationBalanceWeight}
              onChange={(e) => setUtilizationBalanceWeight(e.target.value)}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-1">{t('optimization.tuning.tightnessDesc')}</p>
          </div>
        </div>
      </div>

      {/* Results View */}
      {result ? (
        <div className="space-y-6">
          {/* Summary KPIs Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('optimization.kpi.totalEvaluated')}</span>
              <p className="text-2xl font-black text-slate-900 mt-1">{result.total_packages}</p>
              <span className="text-[11px] text-slate-400">{t('optimization.kpi.cargoUnits')}</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('optimization.kpi.assigned')}</span>
              <p className="text-2xl font-black text-emerald-600 mt-1">{result.assigned_packages_count}</p>
              <span className="text-[11px] text-emerald-700 font-medium">{t('optimization.kpi.placed')}</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('optimization.kpi.fleetWeight')}</span>
              <p className="text-2xl font-black text-blue-600 mt-1">{result.overall_weight_utilization_pct}%</p>
              <span className="text-[11px] text-slate-400">{t('optimization.kpi.totalMass')}</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('optimization.kpi.fleetVolume')}</span>
              <p className="text-2xl font-black text-purple-600 mt-1">{result.overall_volume_utilization_pct}%</p>
              <span className="text-[11px] text-slate-400">{t('optimization.kpi.internalSpace')}</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 text-xs font-semibold gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('cargo_bay')}
              className={`py-3 px-4 border-b-2 transition cursor-pointer shrink-0 ${
                activeTab === 'cargo_bay'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t('optimization.tabs.cargoBay', { count: result.trucks.length })}
            </button>

            <button
              onClick={() => setActiveTab('assignments')}
              className={`py-3 px-4 border-b-2 transition cursor-pointer shrink-0 ${
                activeTab === 'assignments'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t('optimization.tabs.breakdown')}
            </button>

            <button
              onClick={() => setActiveTab('loading_order')}
              className={`py-3 px-4 border-b-2 transition cursor-pointer shrink-0 ${
                activeTab === 'loading_order'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t('optimization.tabs.lifo')}
            </button>

            <button
              onClick={() => setActiveTab('unassigned')}
              className={`py-3 px-4 border-b-2 transition cursor-pointer shrink-0 ${
                activeTab === 'unassigned'
                  ? 'border-rose-600 text-rose-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t('optimization.tabs.unassigned', { count: result.unassigned.length })}
            </button>
          </div>

          {/* TAB 0: 2D VISUAL CARGO TRAILER BAYS */}
          {activeTab === 'cargo_bay' && (
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
                <h4 className="font-bold">{t('optimization.cargoBayTab.title')}</h4>
                <p className="mt-0.5 text-blue-700">{t('optimization.cargoBayTab.desc')}</p>
              </div>

              <div className="space-y-6">
                {result.trucks.map((truck) => (
                  <CargoBayVisualizer key={truck.truck_id} truck={truck} />
                ))}
              </div>
            </div>
          )}

          {/* TAB 1: TRUCK LOAD CARDS */}
          {activeTab === 'assignments' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {result.trucks.map((truck) => (
                <div
                  key={truck.truck_id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4 hover:shadow-md transition-shadow"
                >
                  {/* Truck Header */}
                  <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-slate-900">{truck.truck_number}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                          {t('optimization.breakdown.packagesCount', { count: truck.assigned_packages.length })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{truck.truck_model}</p>
                    </div>

                    <button
                      onClick={() => navigate('/delivery')}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      {t('optimization.breakdown.viewRoute', { km: truck.total_route_distance_km })}
                    </button>
                  </div>

                  {/* Utilization Progress Bars */}
                  <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                    <ProgressBar
                      percentage={truck.weight_utilization_pct}
                      label={t('optimization.breakdown.weightCap')}
                      current={truck.total_assigned_weight_kg}
                      max={truck.max_weight_kg}
                      unit="kg"
                    />
                    <ProgressBar
                      percentage={truck.volume_utilization_pct}
                      label={t('optimization.breakdown.volCap')}
                      current={truck.total_assigned_volume_m3}
                      max={truck.max_volume_m3}
                      unit="m³"
                    />
                  </div>

                  {/* Delivery Stops Overview */}
                  {truck.delivery_stops.length > 0 && (
                    <div className="text-xs">
                      <span className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                        {t('optimization.breakdown.stops')}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        {truck.delivery_stops.map((stop, idx) => (
                          <React.Fragment key={stop.destination}>
                            <span className="px-2 py-1 rounded bg-slate-100 text-slate-800 font-medium text-[11px] flex items-center gap-1">
                              <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold">
                                {stop.stop_number}
                              </span>
                              {stop.destination} ({stop.package_count})
                            </span>
                            {idx < truck.delivery_stops.length - 1 && (
                              <span className="text-slate-400 text-xs">&rarr;</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Assigned Packages List */}
                  <div>
                    <span className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                      {t('optimization.breakdown.manifest')}
                    </span>
                    <div className="mt-2 space-y-1.5 max-h-48 overflow-y-auto pe-1">
                      {truck.assigned_packages.map((pkg) => (
                        <div
                          key={pkg.package_id}
                          className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 border border-slate-100"
                        >
                          <div className="truncate max-w-[240px]">
                            <span className="font-semibold text-slate-800">#{pkg.package_id}</span>{' '}
                            <span className="text-slate-600">{pkg.description}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-slate-500 text-[11px] font-mono" dir="ltr">{pkg.weight_kg}kg</span>
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                                pkg.priority === 'HIGH'
                                  ? 'bg-rose-100 text-rose-700'
                                  : pkg.priority === 'MEDIUM'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {translatePriority(pkg.priority)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: PHYSICAL LOADING ORDER (LIFO) */}
          {activeTab === 'loading_order' && (
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800">
                <h4 className="font-bold">{t('optimization.lifoTab.title')}</h4>
                <p className="mt-0.5 text-blue-700">{t('optimization.lifoTab.desc')}</p>
              </div>

              {result.trucks.map((truck) => (
                <div key={truck.truck_id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {t('optimization.lifoTab.seqTitle', {
                        number: truck.truck_number,
                        model: truck.truck_model,
                      })}
                    </h3>
                    <span className="text-xs text-slate-500">
                      {t('optimization.lifoTab.toLoad', { count: truck.assigned_packages.length })}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                        <tr>
                          <th className="py-2.5 px-3">{t('optimization.lifoTab.cols.order')}</th>
                          <th className="py-2.5 px-3">{t('optimization.lifoTab.cols.id')}</th>
                          <th className="py-2.5 px-3">{t('optimization.lifoTab.cols.desc')}</th>
                          <th className="py-2.5 px-3">{t('optimization.lifoTab.cols.weight')}</th>
                          <th className="py-2.5 px-3">{t('optimization.lifoTab.cols.dest')}</th>
                          <th className="py-2.5 px-3">{t('optimization.lifoTab.cols.rationale')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {truck.assigned_packages.map((pkg) => (
                          <tr key={pkg.package_id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3">
                              <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                                #{pkg.loading_order}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">#{pkg.package_id}</td>
                            <td className="py-2.5 px-3 text-slate-800">{pkg.description}</td>
                            <td className="py-2.5 px-3 font-mono" dir="ltr">{pkg.weight_kg} kg</td>
                            <td className="py-2.5 px-3">{pkg.destination}</td>
                            <td className="py-2.5 px-3 text-slate-500 text-[11px]">{pkg.assignment_reason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: UNASSIGNED DIAGNOSTICS */}
          {activeTab === 'unassigned' && (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                <span className="font-bold">{t('optimization.unassignedTab.noteTitle')}</span>{' '}
                {t('optimization.unassignedTab.noteDesc')}
              </div>

              {result.unassigned.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                  <p className="font-semibold text-emerald-700 text-sm">{t('optimization.unassignedTab.fullTitle')}</p>
                  <p className="mt-1">{t('optimization.unassignedTab.fullDesc')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.unassigned.map((u) => (
                    <div
                      key={u.package_id}
                      className="bg-white p-4 rounded-xl border border-rose-200 shadow-xs space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-xs font-bold text-slate-900">
                            {t('optimization.unassignedTab.pkgPrefix', { id: u.package_id })}
                          </span>
                          <p className="text-xs text-slate-700 font-medium">{u.description}</p>
                        </div>
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded font-bold ${
                            u.priority === 'HIGH'
                              ? 'bg-rose-100 text-rose-700'
                              : u.priority === 'MEDIUM'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {translatePriority(u.priority)}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>{t('optimization.unassignedTab.weight')} {u.weight_kg} kg</span>
                        <span>{t('optimization.unassignedTab.vol')} {u.volume_m3} m³</span>
                        <span>{t('optimization.unassignedTab.dest')} {u.destination}</span>
                      </div>

                      <div className="p-2.5 bg-rose-50 rounded-lg text-rose-800 text-xs font-medium">
                        {u.reason}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center shadow-xs">
          <h3 className="text-base font-bold text-slate-900">{t('optimization.empty.title')}</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6">{t('optimization.empty.desc')}</p>
          {canModify && (
            <button
              onClick={handleRunOptimization}
              disabled={loading}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-blue-500/20 transition cursor-pointer"
            >
              {t('optimization.empty.startBtn')}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
