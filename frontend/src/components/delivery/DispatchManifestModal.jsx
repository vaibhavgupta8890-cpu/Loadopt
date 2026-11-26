import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const DispatchManifestModal = ({ isOpen, onClose, truck }) => {
  const { t, translatePriority } = useLanguage();
  if (!isOpen || !truck) return null;

  const packages = truck.assigned_packages || [];
  const stops = truck.delivery_stops || [];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-base font-bold text-slate-900">{t('delivery.modal.title')}</h3>
            <p className="text-xs text-slate-500">{t('delivery.modal.sub')}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              {t('delivery.modal.printBtn')}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition cursor-pointer"
              title={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-800 print:p-0">
          {/* Header Banner */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
            <div>
              <div className="text-xl font-black tracking-tight text-slate-900">
                {t('delivery.modal.carrier')}
              </div>
              <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                {t('delivery.modal.manifestRef', {
                  id: truck.truck_id,
                  date: new Date().toISOString().slice(0, 10).replace(/-/g, ''),
                })}
              </div>
              <div className="text-[11px] text-slate-500">{t('delivery.modal.depot')}</div>
            </div>

            <div className="text-end">
              <div className="inline-block bg-slate-900 text-white font-bold px-3 py-1 rounded text-xs">
                {t('delivery.modal.officialDispatch')}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {t('delivery.modal.date')} {new Date().toLocaleDateString()}
              </div>
              <div className="text-[11px] text-slate-500">
                {t('delivery.modal.time')} {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Vehicle & Trip Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">{t('delivery.modal.truckNumber')}</span>
              <div className="font-extrabold text-slate-900 text-sm">{truck.truck_number}</div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">{t('delivery.modal.vehicleModel')}</span>
              <div className="font-bold text-slate-900">{truck.truck_model}</div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">{t('delivery.modal.payloadWeight')}</span>
              <div className="font-bold text-slate-900" dir="ltr">
                {truck.total_assigned_weight_kg} / {truck.max_weight_kg} kg ({truck.weight_utilization_pct}%)
              </div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">{t('delivery.modal.routeTotalDist')}</span>
              <div className="font-bold text-blue-600" dir="ltr">{truck.total_route_distance_km} km</div>
            </div>
          </div>

          {/* Stop sequence overview */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider mb-2">
              {t('delivery.modal.plannedStops')}
            </h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-1 bg-slate-200 text-slate-800 rounded font-bold text-[11px]">
                {t('delivery.modal.originZero')}
              </span>
              {stops.map((s) => (
                <span
                  key={s.destination}
                  className="px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded font-semibold text-[11px]"
                >
                  {t('delivery.modal.stopChip', {
                    num: s.stop_number,
                    dest: s.destination,
                    km: s.estimated_leg_distance_km ?? s.distance_from_previous_km ?? 0,
                    count: s.package_count,
                  })}
                </span>
              ))}
            </div>
          </div>

          {/* Cargo Manifest Table */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider mb-2">
              {t('delivery.modal.cargoLineItems', { count: packages.length })}
            </h4>
            <table className="w-full text-start border-collapse border border-slate-200 text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="border border-slate-200 p-2 text-center w-12">{t('delivery.modal.cols.lifo')}</th>
                  <th className="border border-slate-200 p-2">{t('delivery.modal.cols.pkgId')}</th>
                  <th className="border border-slate-200 p-2">{t('delivery.modal.cols.desc')}</th>
                  <th className="border border-slate-200 p-2">{t('delivery.modal.cols.dest')}</th>
                  <th className="border border-slate-200 p-2 text-end">{t('delivery.modal.cols.weight')}</th>
                  <th className="border border-slate-200 p-2 text-center">{t('delivery.modal.cols.priority')}</th>
                  <th className="border border-slate-200 p-2 w-28 text-center">{t('delivery.modal.cols.sign')}</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.package_id} className="hover:bg-slate-50">
                    <td className="border border-slate-200 p-2 text-center font-bold font-mono">
                      #{pkg.loading_order}
                    </td>
                    <td className="border border-slate-200 p-2 font-mono font-semibold">#{pkg.package_id}</td>
                    <td className="border border-slate-200 p-2">{pkg.description}</td>
                    <td className="border border-slate-200 p-2 font-medium">{pkg.destination}</td>
                    <td className="border border-slate-200 p-2 text-end font-mono" dir="ltr">{pkg.weight_kg} kg</td>
                    <td className="border border-slate-200 p-2 text-center">
                      <span className="font-bold text-[10px]">{translatePriority(pkg.priority)}</span>
                    </td>
                    <td className="border border-slate-200 p-2 border-dashed"></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Signatures & Custody Verification */}
          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200 text-xs">
            <div>
              <div className="border-b border-slate-400 pb-8 mb-2"></div>
              <div className="font-bold text-slate-900">{t('delivery.modal.dispatcherSig')}</div>
              <div className="text-slate-500 text-[10px]">{t('delivery.modal.dispatcherSub')}</div>
            </div>
            <div>
              <div className="border-b border-slate-400 pb-8 mb-2"></div>
              <div className="font-bold text-slate-900">{t('delivery.modal.driverSig')}</div>
              <div className="text-slate-500 text-[10px]">{t('delivery.modal.driverSub')}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
