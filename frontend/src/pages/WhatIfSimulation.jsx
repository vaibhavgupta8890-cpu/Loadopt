import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Toast } from '../components/common/Toast';
import { ProgressBar } from '../components/common/ProgressBar';

export const WhatIfSimulation = () => {
  const [trucks, setTrucks] = useState([]);
  const [scenarioType, setScenarioType] = useState('EXCLUDE_TRUCK'); // 'EXCLUDE_TRUCK' | 'URGENT_PACKAGE' | 'REDUCE_CAPACITY'
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [capacityReductionPct, setCapacityReductionPct] = useState(50);

  // Urgent proposed package form
  const [proposedPackage, setProposedPackage] = useState({
    description: 'Urgent Medicine Boxes',
    weight_kg: 1000,
    length_cm: 100,
    width_cm: 100,
    height_cm: 100,
    destination: 'Gurgaon',
    priority: 'HIGH',
  });

  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { canModify } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    const fetchFleet = async () => {
      try {
        const tList = await api.getTrucks();
        setTrucks(tList);
        if (tList.length > 0) {
          setSelectedTruckId(tList[0].truck_id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchFleet();
  }, []);

  const handleRunSimulation = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        scenario_type: scenarioType,
        excluded_truck_id: scenarioType === 'EXCLUDE_TRUCK' ? parseInt(selectedTruckId) : null,
        reduced_capacity_truck_id: scenarioType === 'REDUCE_CAPACITY' ? parseInt(selectedTruckId) : null,
        capacity_reduction_pct: scenarioType === 'REDUCE_CAPACITY' ? parseFloat(capacityReductionPct) : null,
        proposed_package: scenarioType === 'URGENT_PACKAGE' ? proposedPackage : null,
      };

      const data = await api.runSimulation(payload);
      setSimResult(data);
      setSuccess(t('simulation.simSuccess'));
    } catch (err) {
      setError(err.message || 'Simulation run failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPlan = async () => {
    if (!simResult) return;
    if (!window.confirm(t('simulation.confirmApply'))) {
      return;
    }

    setApplying(true);
    setError('');
    setSuccess('');
    try {
      const data = await api.applySimulation({
        simulated_result: simResult.simulated_result,
        persist_proposed_package: scenarioType === 'URGENT_PACKAGE',
        proposed_package: scenarioType === 'URGENT_PACKAGE' ? proposedPackage : null,
      });
      setSuccess(t('simulation.applySuccess', { count: data.assigned_packages }));
    } catch (err) {
      setError(err.message || 'Failed to apply plan.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('simulation.title')}</h2>
          <p className="text-xs text-slate-500 mt-1">{t('simulation.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRunSimulation}
            disabled={loading}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-50"
          >
            {loading ? t('simulation.simulating') : t('simulation.runBtn')}
          </button>

          {simResult && canModify && (
            <button
              onClick={handleApplyPlan}
              disabled={applying}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-500/20 transition cursor-pointer disabled:opacity-50"
            >
              {applying ? t('simulation.applying') : t('simulation.applyBtn')}
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && <Toast type="error" message={error} onClose={() => setError('')} />}
      {success && <Toast type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Scenario Selection Box */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div>
          <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-3">
            {t('simulation.chooseScenario')}
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setScenarioType('EXCLUDE_TRUCK')}
              className={`p-4 rounded-xl border text-start transition cursor-pointer ${
                scenarioType === 'EXCLUDE_TRUCK'
                  ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold text-slate-900 text-xs">{t('simulation.scenarioA.title')}</div>
              <p className="text-[11px] text-slate-500 mt-1">{t('simulation.scenarioA.desc')}</p>
            </button>

            <button
              type="button"
              onClick={() => setScenarioType('URGENT_PACKAGE')}
              className={`p-4 rounded-xl border text-start transition cursor-pointer ${
                scenarioType === 'URGENT_PACKAGE'
                  ? 'border-purple-600 bg-purple-50/50 ring-2 ring-purple-600/20'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold text-slate-900 text-xs">{t('simulation.scenarioB.title')}</div>
              <p className="text-[11px] text-slate-500 mt-1">{t('simulation.scenarioB.desc')}</p>
            </button>

            <button
              type="button"
              onClick={() => setScenarioType('REDUCE_CAPACITY')}
              className={`p-4 rounded-xl border text-start transition cursor-pointer ${
                scenarioType === 'REDUCE_CAPACITY'
                  ? 'border-amber-600 bg-amber-50/50 ring-2 ring-amber-600/20'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold text-slate-900 text-xs">{t('simulation.scenarioC.title')}</div>
              <p className="text-[11px] text-slate-500 mt-1">{t('simulation.scenarioC.desc')}</p>
            </button>
          </div>
        </div>

        {/* Dynamic Scenario Controls */}
        <div className="pt-4 border-t border-slate-100">
          {scenarioType === 'EXCLUDE_TRUCK' && (
            <div className="max-w-md space-y-2">
              <label className="text-xs font-semibold text-slate-700">{t('simulation.excludeLabel')}</label>
              <select
                value={selectedTruckId}
                onChange={(e) => setSelectedTruckId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
              >
                {trucks.map((tr) => (
                  <option key={tr.truck_id} value={tr.truck_id}>
                    {tr.truck_number} ({tr.truck_model}) &bull; {tr.max_weight_kg}kg / {tr.max_volume_m3}m³
                  </option>
                ))}
              </select>
            </div>
          )}

          {scenarioType === 'URGENT_PACKAGE' && (
            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-700 block">{t('simulation.urgentHeader')}</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">{t('simulation.desc')}</label>
                  <input
                    type="text"
                    value={proposedPackage.description}
                    onChange={(e) => setProposedPackage({ ...proposedPackage, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">{t('simulation.weight')}</label>
                  <input
                    type="number"
                    value={proposedPackage.weight_kg}
                    onChange={(e) => setProposedPackage({ ...proposedPackage, weight_kg: parseFloat(e.target.value) || 0 })}
                    dir="ltr"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">{t('simulation.dest')}</label>
                  <input
                    type="text"
                    value={proposedPackage.destination}
                    onChange={(e) => setProposedPackage({ ...proposedPackage, destination: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
            </div>
          )}

          {scenarioType === 'REDUCE_CAPACITY' && (
            <div className="max-w-md space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">{t('simulation.targetVehicle')}</label>
                <select
                  value={selectedTruckId}
                  onChange={(e) => setSelectedTruckId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  {trucks.map((tr) => (
                    <option key={tr.truck_id} value={tr.truck_id}>
                      {tr.truck_number} ({tr.truck_model})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-700">{t('simulation.reductionPct')}</span>
                  <span className="font-bold text-amber-600">
                    {t('simulation.reducedSuffix', { pct: capacityReductionPct })}
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={capacityReductionPct}
                  onChange={(e) => setCapacityReductionPct(e.target.value)}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simulation Comparison Results */}
      {simResult && (
        <div className="space-y-6">
          {/* Impact Narrative Banner */}
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-2xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900">{t('simulation.impactTitle')}</h4>
            <p className="text-sm font-semibold text-purple-950 mt-1">{simResult.impact_summary}</p>
          </div>

          {/* Delta Comparison Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('simulation.kpi.assigned')}</span>
              <div className="flex items-baseline gap-2 mt-1" dir="ltr">
                <span className="text-xl font-bold text-slate-900">{simResult.simulated_summary.assigned_packages}</span>
                <span
                  className={`text-xs font-bold ${
                    simResult.delta.assigned_change >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {simResult.delta.assigned_change >= 0 ? `+${simResult.delta.assigned_change}` : simResult.delta.assigned_change}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                {t('simulation.kpi.vsOriginal', { val: simResult.original_summary.assigned_packages })}
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('simulation.kpi.unassigned')}</span>
              <div className="flex items-baseline gap-2 mt-1" dir="ltr">
                <span className="text-xl font-bold text-slate-900">{simResult.simulated_summary.unassigned_packages}</span>
                <span
                  className={`text-xs font-bold ${
                    simResult.delta.unassigned_change <= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {simResult.delta.unassigned_change >= 0 ? `+${simResult.delta.unassigned_change}` : simResult.delta.unassigned_change}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                {t('simulation.kpi.vsOriginal', { val: simResult.original_summary.unassigned_packages })}
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('simulation.kpi.weightUtil')}</span>
              <div className="flex items-baseline gap-2 mt-1" dir="ltr">
                <span className="text-xl font-bold text-blue-600">
                  {simResult.simulated_summary.overall_weight_utilization_pct}%
                </span>
                <span
                  className={`text-xs font-bold ${
                    simResult.delta.weight_util_change_pct >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {simResult.delta.weight_util_change_pct >= 0 ? `+${simResult.delta.weight_util_change_pct}%` : `${simResult.delta.weight_util_change_pct}%`}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                {t('simulation.kpi.vsOriginal', { val: `${simResult.original_summary.overall_weight_utilization_pct}%` })}
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-semibold uppercase">{t('simulation.kpi.volumeUtil')}</span>
              <div className="flex items-baseline gap-2 mt-1" dir="ltr">
                <span className="text-xl font-bold text-purple-600">
                  {simResult.simulated_summary.overall_volume_utilization_pct}%
                </span>
                <span
                  className={`text-xs font-bold ${
                    simResult.delta.volume_util_change_pct >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {simResult.delta.volume_util_change_pct >= 0 ? `+${simResult.delta.volume_util_change_pct}%` : `${simResult.delta.volume_util_change_pct}%`}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                {t('simulation.kpi.vsOriginal', { val: `${simResult.original_summary.overall_volume_utilization_pct}%` })}
              </span>
            </div>
          </div>

          {/* Newly Unassigned Warning (if any) */}
          {simResult.newly_unassigned_packages?.length > 0 && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
              <div className="font-bold text-amber-900 text-xs">{t('simulation.displacedTitle')}</div>
              <p className="text-xs text-amber-800">{t('simulation.displacedDesc')}</p>
              <ul className="list-disc list-inside text-xs text-amber-900 font-medium pt-1">
                {simResult.newly_unassigned_packages.map((name, i) => (
                  <li key={i}>{name}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Revised Fleet Allocation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {simResult.simulated_result.trucks.map((tr) => (
              <div key={tr.truck_id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{tr.truck_number}</span>
                  <span className="text-slate-500 font-medium">
                    {t('simulation.assignedCount', { count: tr.assigned_packages.length })}
                  </span>
                </div>
                <ProgressBar
                  percentage={tr.weight_utilization_pct}
                  label={t('simulation.cardWeight')}
                  current={tr.total_assigned_weight_kg}
                  max={tr.max_weight_kg}
                  unit="kg"
                  height="h-1.5"
                />
                <ProgressBar
                  percentage={tr.volume_utilization_pct}
                  label={t('simulation.cardVolume')}
                  current={tr.total_assigned_volume_m3}
                  max={tr.max_volume_m3}
                  unit="m³"
                  height="h-1.5"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
