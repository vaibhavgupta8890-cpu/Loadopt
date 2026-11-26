import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { Toast } from '../components/common/Toast';

export const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('trucks'); // 'trucks' | 'packages'

  const { t, translateStatus, translatePriority } = useLanguage();

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.getReportsSummary();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDownload = async (type) => {
    setDownloading(true);
    try {
      let blob;
      let filename = 'report.csv';
      if (type === 'trucks') {
        blob = await api.downloadTrucksCsv();
        filename = 'loadopt_trucks_utilization.csv';
      } else if (type === 'packages') {
        blob = await api.downloadPackagesCsv();
        filename = 'loadopt_packages_inventory.csv';
      } else if (type === 'assignments') {
        blob = await api.downloadAssignmentsCsv();
        filename = 'loadopt_active_assignments.csv';
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setSuccess(t('reports.exportSuccess', { file: filename }));
    } catch (err) {
      setError(err.message || 'CSV download failed.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('reports.title')}</h2>
          <p className="text-xs text-slate-500 mt-1">{t('reports.subtitle')}</p>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleDownload('trucks')}
            disabled={downloading}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            {t('reports.trucksCsv')}
          </button>
          <button
            onClick={() => handleDownload('packages')}
            disabled={downloading}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            {t('reports.packagesCsv')}
          </button>
          <button
            onClick={() => handleDownload('assignments')}
            disabled={downloading}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            {t('reports.assignmentsCsv')}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && <Toast type="error" message={error} onClose={() => setError('')} />}
      {success && <Toast type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold uppercase">{t('reports.kpi.fleetSize')}</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{data?.truck_count ?? 0}</p>
          <span className="text-[11px] text-slate-400">{t('reports.kpi.totalTrucks')}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold uppercase">{t('reports.kpi.totalCargo')}</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{data?.package_count ?? 0}</p>
          <span className="text-[11px] text-slate-400">{t('reports.kpi.inDb')}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold uppercase">{t('reports.kpi.activeAssign')}</span>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{data?.active_assignments_count ?? 0}</p>
          <span className="text-[11px] text-emerald-700 font-medium">{t('reports.kpi.assignedFleet')}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold uppercase">{t('reports.kpi.avgWeight')}</span>
          <p className="text-2xl font-extrabold text-blue-600 mt-1" dir="ltr">{data?.avg_weight_utilization ?? 0}%</p>
          <span className="text-[11px] text-slate-400">{t('reports.kpi.validVehicles')}</span>
        </div>
      </div>

      {/* Report Tables Tabbed View */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="flex border-b border-slate-200 px-6 pt-4 text-xs font-semibold gap-6">
          <button
            onClick={() => setActiveTab('trucks')}
            className={`pb-3 border-b-2 transition cursor-pointer ${
              activeTab === 'trucks'
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t('reports.tabs.trucks', { count: data?.truck_records?.length || 0 })}
          </button>
          <button
            onClick={() => setActiveTab('packages')}
            className={`pb-3 border-b-2 transition cursor-pointer ${
              activeTab === 'packages'
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t('reports.tabs.packages', { count: data?.package_records?.length || 0 })}
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
            {t('reports.loading')}
          </div>
        ) : activeTab === 'trucks' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">{t('reports.truckCols.vehicle')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.model')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.status')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.assignedWeight')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.maxWeight')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.weightUtil')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.assignedVolume')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.maxVolume')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.volumeUtil')}</th>
                  <th className="py-3 px-4">{t('reports.truckCols.packages')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {(data?.truck_records || []).map((tr) => (
                  <tr key={tr.truck_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{tr.truck_number}</td>
                    <td className="py-3 px-4 text-slate-700">{tr.model}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {translateStatus(tr.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono" dir="ltr">{tr.assigned_weight_kg} kg</td>
                    <td className="py-3 px-4 font-mono" dir="ltr">{tr.max_weight_kg} kg</td>
                    <td className="py-3 px-4 font-bold text-blue-600" dir="ltr">{tr.weight_utilization_pct}%</td>
                    <td className="py-3 px-4 font-mono" dir="ltr">{tr.assigned_volume_m3} m³</td>
                    <td className="py-3 px-4 font-mono" dir="ltr">{tr.max_volume_m3} m³</td>
                    <td className="py-3 px-4 font-bold text-purple-600" dir="ltr">{tr.volume_utilization_pct}%</td>
                    <td className="py-3 px-4 font-bold">{tr.assigned_packages}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">{t('reports.pkgCols.id')}</th>
                  <th className="py-3 px-4">{t('reports.pkgCols.desc')}</th>
                  <th className="py-3 px-4">{t('reports.pkgCols.weight')}</th>
                  <th className="py-3 px-4">{t('reports.pkgCols.volume')}</th>
                  <th className="py-3 px-4">{t('reports.pkgCols.dest')}</th>
                  <th className="py-3 px-4">{t('reports.pkgCols.priority')}</th>
                  <th className="py-3 px-4">{t('reports.pkgCols.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {(data?.package_records || []).map((p) => (
                  <tr key={p.package_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">#{p.package_id}</td>
                    <td className="py-3 px-4 text-slate-800">{p.description}</td>
                    <td className="py-3 px-4 font-mono" dir="ltr">{p.weight_kg} kg</td>
                    <td className="py-3 px-4 font-mono" dir="ltr">{p.volume_m3.toFixed(3)} m³</td>
                    <td className="py-3 px-4">{p.destination}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {translatePriority(p.priority)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700">
                        {translateStatus(p.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
