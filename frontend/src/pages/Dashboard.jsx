import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { StatCard } from '../components/common/StatCard';
import { ProgressBar } from '../components/common/ProgressBar';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fleetFilter, setFleetFilter] = useState('ALL'); // 'ALL' | 'AVAILABLE' | 'LOADED'
  const { canModify } = useAuth();
  const { t, translateStatus, translatePriority } = useLanguage();
  const navigate = useNavigate();

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError('');
      const metrics = await api.getDashboardMetrics();
      setData(metrics);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl shadow-sm animate-pulse">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
        <p className="text-sm font-semibold text-slate-700">{t('dashboard.loadingText')}</p>
        <span className="text-xs text-slate-400">{t('dashboard.loadingSub')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchMetrics}
            className="px-3.5 py-1.5 bg-rose-600 text-white text-xs font-semibold rounded-lg hover:bg-rose-700 transition cursor-pointer"
          >
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  // Filter trucks based on fleetFilter tab
  const filteredTrucks = (data?.truck_utilization_summary || []).filter((truck) => {
    if (fleetFilter === 'AVAILABLE') return truck.status === 'AVAILABLE';
    if (fleetFilter === 'LOADED') return truck.assigned_weight_kg > 0 || truck.status === 'IN_TRANSIT';
    return true;
  });

  // Chart data formatting
  const truckUtilizationChartData = (data?.truck_utilization_summary || []).map((truck) => ({
    name: truck.truck_number,
    weight: truck.weight_utilization_pct,
    volume: truck.volume_utilization_pct,
  }));

  const priorityChartData = Object.entries(data?.priority_distribution || {}).map(([key, value]) => ({
    key,
    name: translatePriority(key),
    value,
  }));

  const PRIORITY_COLORS = {
    HIGH: '#EF4444',
    MEDIUM: '#F59E0B',
    LOW: '#3B82F6',
  };

  const highPriorityPendingCount = data?.high_priority_pending_packages ?? 0;

  return (
    <div className="space-y-6">
      {/* Top Banner & Operational Command Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t('dashboard.telematicsActive')}
            </span>
            <span className="text-xs text-slate-400">&bull; {t('dashboard.centralHub')}</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1">
            {t('dashboard.title')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('dashboard.subtitle')}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate('/optimization')}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
          >
            {t('dashboard.optimizeFleetLoad')}
          </button>
          <button
            onClick={() => navigate('/simulation')}
            className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            {t('dashboard.whatIfSimulation')}
          </button>
          {canModify && (
            <>
              <button
                onClick={() => navigate('/trucks')}
                className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                {t('dashboard.addTruck')}
              </button>
              <button
                onClick={() => navigate('/packages')}
                className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                {t('dashboard.addPackage')}
              </button>
            </>
          )}
          <button
            onClick={fetchMetrics}
            className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition cursor-pointer"
            title={t('dashboard.refreshTooltip')}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* High-Priority Urgent Dispatch Alert Ribbon */}
      {highPriorityPendingCount > 0 && (
        <div className="p-4 bg-gradient-to-r from-rose-500 via-rose-600 to-amber-600 rounded-2xl text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div>
            <div className="font-extrabold text-sm flex items-center gap-2">
              <span>{t('dashboard.urgentTitle')}</span>
              <span className="bg-white text-rose-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                {t('dashboard.actionNeeded')}
              </span>
            </div>
            <p className="text-xs text-white/90 mt-0.5">
              {t('dashboard.urgentDesc', { count: highPriorityPendingCount })}
            </p>
          </div>

          <button
            onClick={() => navigate('/optimization')}
            className="px-4 py-2 bg-white hover:bg-slate-50 text-rose-700 font-extrabold text-xs rounded-xl shadow-xs transition cursor-pointer shrink-0"
          >
            {t('dashboard.assignViaOptimization')} &rarr;
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title={t('dashboard.kpi.totalFleet')}
          value={data?.total_trucks ?? 0}
          subtitle={t('dashboard.kpi.vehiclesReady', { count: data?.available_trucks ?? 0 })}
        />
        <StatCard
          title={t('dashboard.kpi.cargoInventory')}
          value={data?.total_packages ?? 0}
          subtitle={t('dashboard.kpi.allocatedPending', {
            assigned: data?.assigned_packages ?? 0,
            pending: data?.unassigned_packages ?? 0,
          })}
        />
        <StatCard
          title={t('dashboard.kpi.avgWeight')}
          value={`${data?.average_weight_utilization_pct ?? 0}%`}
          subtitle={t('dashboard.kpi.fleetMass')}
        />
        <StatCard
          title={t('dashboard.kpi.avgVolume')}
          value={`${data?.average_volume_utilization_pct ?? 0}%`}
          subtitle={t('dashboard.kpi.internalCubic')}
        />
      </div>

      {/* Visualizations Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Truck Utilization Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {t('dashboard.charts.payloadAnalysis')}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{t('dashboard.charts.payloadSub')}</p>
            </div>
            <button
              onClick={() => navigate('/trucks')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              {t('dashboard.charts.manageFleet')} &rarr;
            </button>
          </div>

          <div className="h-64" dir="ltr">
            {truckUtilizationChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={truckUtilizationChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="weight" name={t('dashboard.charts.weightUtil')} fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="volume" name={t('dashboard.charts.volumeUtil')} fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                {t('dashboard.charts.noTruckData')}
              </div>
            )}
          </div>
        </div>

        {/* Priority & Delivery Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {t('dashboard.charts.priorityDist')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t('dashboard.charts.prioritySub')}</p>
          </div>

          <div className="h-52 my-2" dir="ltr">
            {priorityChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {priorityChartData.map((entry) => (
                      <Cell key={`cell-${entry.key}`} fill={PRIORITY_COLORS[entry.key] || '#94A3B8'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                {t('dashboard.charts.noPriorityData')}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">{t('dashboard.charts.pendingCargo')}</span>
            <button
              onClick={() => navigate('/optimization')}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              {t('dashboard.charts.solveAllocation')} &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Fleet Live Payload Matrix & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fleet Payload Status with Interactive Filters */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {t('dashboard.fleet.title')}
              </h3>
              <p className="text-xs text-slate-500">{t('dashboard.fleet.sub')}</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setFleetFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  fleetFilter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('dashboard.fleet.all', { count: data?.truck_utilization_summary?.length || 0 })}
              </button>
              <button
                onClick={() => setFleetFilter('AVAILABLE')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  fleetFilter === 'AVAILABLE'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('dashboard.fleet.ready')}
              </button>
              <button
                onClick={() => setFleetFilter('LOADED')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  fleetFilter === 'LOADED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('dashboard.fleet.loaded')}
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredTrucks.map((truck) => (
              <div
                key={truck.truck_id}
                className="p-4 rounded-xl border border-slate-200/70 bg-gradient-to-r from-slate-50/60 to-white hover:border-blue-300 hover:shadow-xs transition space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-extrabold text-slate-900 text-sm">{truck.truck_number}</span>
                    <span className="text-slate-500 text-xs ms-2 truncate max-w-[200px]">{truck.truck_model}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                        truck.status === 'AVAILABLE'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {translateStatus(truck.status)}
                    </span>
                    <button
                      onClick={() => navigate('/delivery')}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 px-2 py-0.5 rounded hover:bg-blue-50 transition cursor-pointer"
                    >
                      {t('dashboard.fleet.routeDetails')} &rarr;
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <ProgressBar
                    percentage={truck.weight_utilization_pct}
                    label={t('dashboard.fleet.weightPayload')}
                    current={truck.assigned_weight_kg}
                    max={truck.max_weight_kg}
                    unit="kg"
                    height="h-2"
                  />
                  <ProgressBar
                    percentage={truck.volume_utilization_pct}
                    label={t('dashboard.fleet.volumePayload')}
                    current={truck.assigned_volume_m3}
                    max={truck.max_volume_m3}
                    unit="m³"
                    height="h-2"
                  />
                </div>
              </div>
            ))}

            {filteredTrucks.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-400">
                {t('dashboard.fleet.noMatch')}
              </div>
            )}
          </div>
        </div>

        {/* Audit / Live Activity Feed */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {t('dashboard.audit.title')}
              </h3>
              <span className="text-[11px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {t('dashboard.audit.liveSync')}
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[380px] pe-1">
              {(data?.recent_activities || []).map((act) => (
                <div key={act.id} className="text-xs pb-3 border-b border-slate-100 last:border-0">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{act.action.replace(/_/g, ' ')}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-2">{act.details || act.entity}</p>
                </div>
              ))}
              {(!data?.recent_activities || data.recent_activities.length === 0) && (
                <p className="text-xs text-slate-400 py-6 text-center">{t('dashboard.audit.noLogs')}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>{t('dashboard.audit.rdbmsLogging')}</span>
            <span className="font-mono text-slate-400 text-[10px]">{t('dashboard.audit.isoReady')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
