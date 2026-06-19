import React, { useState, useMemo } from 'react';
import { FixedAsset, Company } from '../types';
import { 
  Cpu, PlusCircle, PenTool, TrendingDown, RefreshCcw, 
  Trash2, Plus, PenTool as ToolIcon, Calendar, DollarSign
} from 'lucide-react';

interface AssetsProps {
  company: Company;
  assets: FixedAsset[];
  onAddAsset: (asset: Omit<FixedAsset, 'id' | 'companyId'>) => void;
  onDeleteAsset: (id: string) => void;
  onAddMaintenance: (assetId: string, maintenance: { fecha: string; descripcion: string; costo: number }) => void;
}

export default function Assets({
  company,
  assets,
  onAddAsset,
  onDeleteAsset,
  onAddMaintenance
}: AssetsProps) {
  // Adding asset form state
  const [astCodigo, setAstCodigo] = useState('');
  const [astNombre, setAstNombre] = useState('');
  const [astFecha, setAstFecha] = useState(new Date().toISOString().split('T')[0]);
  const [astValor, setAstValor] = useState<number>(0);
  const [astVida, setAstVida] = useState<number>(5); // 5 years default (e.g. computers)

  // Maintenance form states
  const [maintAssetId, setMaintAssetId] = useState('');
  const [maintFecha, setMaintFecha] = useState(new Date().toISOString().split('T')[0]);
  const [maintDesc, setMaintDesc] = useState('');
  const [maintCosto, setMaintCosto] = useState<number>(0);

  const handleAssetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!astCodigo || !astNombre || astValor <= 0 || astVida <= 0) {
      alert('Por favor complete todos los datos del Activo Corriente.');
      return;
    }

    onAddAsset({
      codigo: astCodigo,
      nombre: astNombre,
      fechaAdquisicion: astFecha,
      valor: astValor,
      vidaUtil: astVida,
      mantenimientos: []
    });

    setAstCodigo('');
    setAstNombre('');
    setAstValor(0);
    setAstVida(5);
    alert('Activo fijo registrado en el inventario patrimonial.');
  };

  const handleMaintenanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintAssetId || !maintDesc || maintCosto <= 0) {
      alert('Verifique los datos del mantenimiento realizado.');
      return;
    }

    onAddMaintenance(maintAssetId, {
      fecha: maintFecha,
      descripcion: maintDesc,
      costo: maintCosto
    });

    setMaintDesc('');
    setMaintCosto(0);
    setMaintAssetId('');
    alert('Bitácora de mantenimiento y costo operacional extendido agregados.');
  };

  // Helper calculation for linear depreciation
  // Depreciation = Cost * (Months elapsed / (Life in years * 12))
  const calculateDepreciationDetails = (asset: FixedAsset) => {
    const cost = asset.valor;
    const lifeYears = asset.vidaUtil;
    
    const adqDate = new Date(asset.fechaAdquisicion);
    const currentDate = new Date('2026-06-17'); // static reference local date

    // Calculate months elapsed
    let monthsElapsed = (currentDate.getFullYear() - adqDate.getFullYear()) * 12 + (currentDate.getMonth() - adqDate.getMonth());
    monthsElapsed = Math.max(0, monthsElapsed);

    // Rate
    const totalMonths = lifeYears * 12;
    const monthsAmortized = Math.min(monthsElapsed, totalMonths);

    const accumulatedDep = parseFloat(((cost * monthsAmortized) / totalMonths).toFixed(2));
    const netValue = parseFloat((cost - accumulatedDep).toFixed(2));
    const annualDep = parseFloat((cost / lifeYears).toFixed(2));

    return {
      monthsAmortized,
      accumulatedDep,
      netValue,
      annualDep
    };
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top statistics overview info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 bg-slate-950 text-emerald-400 rounded-xl">
            <Cpu className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Costo Activos Fijos Brutos</p>
            <p className="text-xl font-bold text-slate-900">
              {company.moneda === 'USD' ? '$' : 'S/.'} {assets.reduce((sum, a) => sum + a.valor, 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Maquinarias, equipos y computadoras</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 bg-rose-50 text-rose-600 rounded-xl">
            <TrendingDown className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Depreciación Acumulada Est.</p>
            <p className="text-xl font-bold text-rose-600">
              -{company.moneda === 'USD' ? '$' : 'S/.'} {assets.reduce((sum, a) => sum + calculateDepreciationDetails(a).accumulatedDep, 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Desgaste calculado al {new Date('2026-06-17').toLocaleDateString()}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <RefreshCcw className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Valor Neto en Libros</p>
            <p className="text-xl font-bold text-emerald-700">
              {company.moneda === 'USD' ? '$' : 'S/.'} {assets.reduce((sum, a) => sum + calculateDepreciationDetails(a).netValue, 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Valor residual amortizado patrimonial</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Register Asset fixed form */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5 text-sm sm:text-base">
            <PlusCircle className="h-4.5 w-4.5 text-emerald-650" />
            Ingresar Activo Tangible / Maquinaria
          </h3>

          <form onSubmit={handleAssetSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400">Código Único Activo</label>
              <input
                type="text"
                required
                placeholder="e.g. ACT-00109"
                value={astCodigo}
                onChange={(e) => setAstCodigo(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400">Nombre o Descripción Física</label>
              <input
                type="text"
                required
                placeholder="e.g. Servidor de Backup, Camioneta"
                value={astNombre}
                onChange={(e) => setAstNombre(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400">Fecha Compra</label>
                <input
                  type="date"
                  required
                  value={astFecha}
                  onChange={(e) => setAstFecha(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400">Vida Útil (Años)</label>
                <input
                  type="number"
                  required
                  placeholder="5"
                  value={astVida || ''}
                  onChange={(e) => setAstVida(Math.max(1, parseInt(e.target.value) || 5))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
                />
                <p className="text-[9px] text-slate-400 mt-0.5">e.g. PC: 4a, Aut: 5a, Edif: 20a</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400">Valor Inicial de Compra</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-sm">
                  {company.moneda === 'USD' ? '$' : 'S/.'}
                </span>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={astValor || ''}
                  onChange={(e) => setAstValor(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-850 text-white font-semibold py-2 px-4 rounded-lg shadow text-sm cursor-pointer"
            >
              Registrar en Patrimonio
            </button>
          </form>

          {/* Add Maintenance logs form */}
          <div className="border-t border-slate-100 pt-4 mt-2">
            <h4 className="font-bold text-slate-950 text-xs flex items-center gap-1.5 uppercase mb-3 text-slate-500">
              <ToolIcon className="h-4 w-4" /> Bitácora de Mantenimiento
            </h4>

            {assets.length === 0 ? (
              <p className="text-slate-400 text-[11px]">Sin activos para mantenimiento.</p>
            ) : (
              <form onSubmit={handleMaintenanceSubmit} className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Elegir Activo Fijo</label>
                  <select
                    required
                    value={maintAssetId}
                    onChange={(e) => setMaintAssetId(e.target.value)}
                    className="block w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
                  >
                    <option value="">-- Elija Activo --</option>
                    {assets.map(a => (
                      <option key={a.id} value={a.id}>[{a.codigo}] {a.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400">Fecha Mtto</label>
                    <input
                      type="date"
                      required
                      value={maintFecha}
                      onChange={(e) => setMaintFecha(e.target.value)}
                      className="block w-full mt-1 px-2 py-1 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400">Costo Mtto</label>
                    <input
                      type="number"
                      required
                      value={maintCosto || ''}
                      onChange={(e) => setMaintCosto(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="block w-full mt-1 px-2 py-1 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Detalle Servició Técnico</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cambio de bujías o recalibración"
                    value={maintDesc}
                    onChange={(e) => setMaintDesc(e.target.value)}
                    className="block w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-850 font-bold py-1 px-3 text-xs rounded-lg transition text-center cursor-pointer"
                >
                  Agregar Mtto a Historial
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Assets listings and schedule charts */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2 space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
            Historial de Bienes de Capital Fijo
          </h3>

          {assets.length === 0 ? (
            <p className="text-slate-400 text-center py-12 text-sm">Sin inventario físico cargado.</p>
          ) : (
            <div className="space-y-6">
              {assets.map((asset) => {
                const details = calculateDepreciationDetails(asset);
                return (
                  <div key={asset.id} className="border border-slate-200 rounded-2xl p-4 bg-white space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-2 border-b border-slate-150">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-550 font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded">
                            {asset.codigo}
                          </span>
                          <h4 className="font-bold text-slate-900 text-sm sm:text-base">{asset.nombre}</h4>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Adquirido el <strong className="text-slate-700">{asset.fechaAdquisicion}</strong> | Vida Estimada: {asset.vidaUtil} años
                        </p>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <p className="text-xs text-slate-400 font-bold uppercase">Costo Original</p>
                        <p className="text-base font-bold text-slate-900">
                          {company.moneda === 'USD' ? '$' : 'S/.'} {asset.valor.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>

                    {/* Math parameters details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Depre. Anual Lineal</span>
                        <p className="font-mono text-sm font-bold text-slate-850">
                          {company.moneda === 'USD' ? '$' : 'S/.'} {details.annualDep.toFixed(2)}
                        </p>
                        <span className="text-[9px] text-slate-400 block font-sans">Sinking rate: {Math.round((1 / asset.vidaUtil)*100)}% anual</span>
                      </div>

                      <div className="p-3 bg-rose-50 rounded-xl space-y-1">
                        <span className="text-[10px] text-rose-500 uppercase font-bold">Mece Amortizado Est.</span>
                        <p className="font-mono text-sm font-bold text-rose-700">
                          {company.moneda === 'USD' ? '$' : 'S/.'} {details.accumulatedDep.toFixed(2)}
                        </p>
                        <span className="text-[9px] text-rose-450 block font-sans">Consumido: {details.monthsAmortized} meses desc.</span>
                      </div>

                      <div className="p-3 bg-emerald-50 rounded-xl space-y-1">
                        <span className="text-[10px] text-emerald-600 uppercase font-bold">Valor Libro Neto</span>
                        <p className="font-mono text-sm font-bold text-emerald-800">
                          {company.moneda === 'USD' ? '$' : 'S/.'} {details.netValue.toFixed(2)}
                        </p>
                        <span className="text-[9px] text-emerald-450 block font-sans">Valor contable remanente</span>
                      </div>
                    </div>

                    {/* Mainatenance Log display inside cards */}
                    {asset.mantenimientos && asset.mantenimientos.length > 0 ? (
                      <div className="space-y-2 border-t border-slate-100 pt-3">
                        <p className="text-[10px] font-black uppercase text-slate-400">Acontecimientos Mtto:</p>
                        {asset.mantenimientos.map((m) => (
                          <div key={m.id} className="flex justify-between items-center text-xs bg-slate-50 border border-slate-200 p-2 rounded-lg font-sans">
                            <div className="font-medium text-slate-700 font-sans">
                              {m.descripcion} <span className="text-slate-400 font-mono">({m.fecha})</span>
                            </div>
                            <span className="font-bold text-slate-900 shrink-0 select-none">
                              Cost: {company.moneda === 'USD' ? '$' : 'S/.'} {m.costo.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 text-[10px] pt-1">Sin historial de mantenimiento.</p>
                    )}

                    {/* Delete action */}
                    <div className="flex justify-end pt-2 border-t border-slate-100">
                      <button
                        onClick={() => onDeleteAsset(asset.id)}
                        className="text-xs text-rose-500 hover:text-rose-700 font-bold inline-flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Dar de Baja Activo
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
