import React, { useState, useMemo } from 'react';
import { Supplier, Purchase, Company } from '../types';
import { 
  Users, Receipt, PlusCircle, AlertTriangle, CheckCircle, 
  Clock, DollarSign, BarChart3, FileSpreadsheet, Search, ListFilter, Trash2, Calendar
} from 'lucide-react';

interface PurchasesSuppliersProps {
  company: Company;
  suppliers: Supplier[];
  purchases: Purchase[];
  onAddSupplier: (supplier: Omit<Supplier, 'id' | 'companyId'>) => void;
  onAddPurchase: (purchase: Omit<Purchase, 'id' | 'companyId'>) => void;
  onDeletePurchase: (id: string) => void;
  onPayPurchase: (id: string) => void;
}

export default function PurchasesSuppliers({
  company,
  suppliers,
  purchases,
  onAddSupplier,
  onAddPurchase,
  onDeletePurchase,
  onPayPurchase
}: PurchasesSuppliersProps) {
  // Tabs
  const [activeSubTab, setActiveSubTab] = useState<'compra_list' | 'proveedores' | 'reportes'>('compra_list');

  // Supplier Form State
  const [supNombre, setSupNombre] = useState('');
  const [supRuc, setSupRuc] = useState('');
  const [supCorreo, setSupCorreo] = useState('');
  const [supTelefono, setSupTelefono] = useState('');
  const [supDireccion, setSupDireccion] = useState('');
  
  // Purchase Form State
  const [purSupplierId, setPurSupplierId] = useState('');
  const [purFactNo, setPurFactNo] = useState('');
  const [purFecha, setPurFecha] = useState(new Date().toISOString().split('T')[0]);
  const [purConcepto, setPurConcepto] = useState('');
  const [purSubtotal, setPurSubtotal] = useState<number>(0);
  const [purEstado, setPurEstado] = useState<'Pagado' | 'Pendiente' | 'Vencido'>('Pagado');
  const [simulatedPdfName, setSimulatedPdfName] = useState('');

  // Searches/Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Calculated taxes & total for the purchase insertion form
  const isPeruvian = company?.ruc?.startsWith('20') || company?.pais?.toLowerCase().includes('per');
  const taxRate = isPeruvian ? 0.18 : 0.16; // IGV 18% or general tax 16%
  const computedTax = parseFloat((purSubtotal * taxRate).toFixed(2));
  const computedTotal = parseFloat((purSubtotal * (1 + taxRate)).toFixed(2));

  // Handler submissions
  const handleSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supNombre || !supRuc) {
      alert('Nombre y RUC de proveedor obligatorios.');
      return;
    }
    onAddSupplier({
      nombre: supNombre,
      ruc: supRuc,
      correo: supCorreo,
      telefono: supTelefono,
      direccion: supDireccion
    });
    // Reset
    setSupNombre('');
    setSupRuc('');
    setSupCorreo('');
    setSupTelefono('');
    setSupDireccion('');
    alert('Proveedor creado exitosamente.');
  };

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purSupplierId || !purFactNo || purSubtotal <= 0) {
      alert('Verifique el proveedor, número de factura y subtotal.');
      return;
    }
    onAddPurchase({
      supplierId: purSupplierId,
      facturaNumero: purFactNo,
      fecha: purFecha,
      concepto: purConcepto,
      subtotal: purSubtotal,
      impuesto: computedTax,
      total: computedTotal,
      estado: purEstado,
      pdfUrl: simulatedPdfName || `XML_FACTURA_${purFactNo}.pdf`
    });
    // Reset
    setPurFactNo('');
    setPurConcepto('');
    setPurSubtotal(0);
    setSimulatedPdfName('');
    alert('Compra y obligación contable registrada.');
  };

  // Filter purchases
  const filteredPurchases = useMemo(() => {
    return purchases.filter((p) => {
      const supplierName = suppliers.find(s => s.id === p.supplierId)?.nombre.toLowerCase() || '';
      const invoiceNo = p.facturaNumero.toLowerCase();
      const concept = p.concepto.toLowerCase();
      const query = searchQuery.toLowerCase();

      const matchesSearch = supplierName.includes(query) || invoiceNo.includes(query) || concept.includes(query);
      const matchesStatus = statusFilter === 'todos' || p.estado === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [purchases, suppliers, searchQuery, statusFilter]);

  // Statistics Computations
  const stats = useMemo(() => {
    let pagadas = 0;
    let pendientes = 0;
    let vencidas = 0;

    purchases.forEach((p) => {
      if (p.estado === 'Pagado') {
        pagadas += p.total;
      } else if (p.estado === 'Pendiente') {
        pendientes += p.total;
      } else {
        vencidas += p.total;
      }
    });

    return { pagadas, pendientes, vencidas, totalGenerado: pagadas + pendientes + vencidas };
  }, [purchases]);

  // Reports details
  const reportData = useMemo(() => {
    const byProveedor: { [name: string]: number } = {};
    const byMes: { [mes: string]: number } = {};
    
    purchases.forEach((p) => {
      const sName = suppliers.find(s => s.id === p.supplierId)?.nombre || 'Proveedor Desconocido';
      byProveedor[sName] = (byProveedor[sName] || 0) + p.total;

      const mes = p.fecha.substring(0, 7); // e.g., '2026-06'
      byMes[mes] = (byMes[mes] || 0) + p.total;
    });

    return {
      byProveedor: Object.entries(byProveedor).map(([name, val]) => ({ name, val })),
      byMes: Object.entries(byMes).sort().map(([mes, val]) => ({ mes, val }))
    };
  }, [purchases, suppliers]);

  return (
    <div className="space-y-6 font-sans">
      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveSubTab('compra_list')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'compra_list'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Receipt className="h-4.5 w-4.5" /> Compras y Comprobantes
        </button>
        <button
          onClick={() => setActiveSubTab('proveedores')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'proveedores'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="h-4.5 w-4.5" /> Proveedores de Servicios
        </button>
        <button
          onClick={() => setActiveSubTab('reportes')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'reportes'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="h-4.5 w-4.5" /> Reportes de Egresos
        </button>
      </div>

      {activeSubTab === 'compra_list' && (
        <div className="space-y-6">
          {/* Top Key Metrics Banner */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                <DollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Compras</p>
                <p className="text-lg font-bold text-slate-800">
                  {company.moneda === 'USD' ? '$' : 'S/.'} {stats.totalGenerado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pagado / Cancelado</p>
                <p className="text-lg font-bold text-slate-800">
                  {company.moneda === 'USD' ? '$' : 'S/.'} {stats.pagadas.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cuentas por Pagar</p>
                <p className="text-lg font-bold text-amber-700">
                  {company.moneda === 'USD' ? '$' : 'S/.'} {stats.pendientes.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Vencimientos Alerta</p>
                <p className="text-lg font-bold text-rose-600">
                  {company.moneda === 'USD' ? '$' : 'S/.'} {stats.vencidas.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Purchase Form registration */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1">
                <PlusCircle className="h-4.5 w-4.5 text-emerald-500" />
                Registrar Factura de Compra
              </h3>

              {suppliers.length === 0 ? (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-sm text-amber-800">
                  Debes registrar al menos un <strong>Proveedor de Servicios</strong> antes de añadir facturas de compras.
                </div>
              ) : (
                <form onSubmit={handlePurchaseSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Proveedor</label>
                    <select
                      required
                      value={purSupplierId}
                      onChange={(e) => setPurSupplierId(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    >
                      <option value="">-- Elija un Proveedor --</option>
                      {suppliers.map(s => (
                        <option key={s.id} value={s.id}>{s.nombre} - [RUC: {s.ruc}]</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Número de Factura</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. F001-02452"
                      value={purFactNo}
                      onChange={(e) => setPurFactNo(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Fecha Factura</label>
                      <input
                        type="date"
                        required
                        value={purFecha}
                        onChange={(e) => setPurFecha(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Estado Inicial</label>
                      <select
                        value={purEstado}
                        onChange={(e) => setPurEstado(e.target.value as any)}
                        className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      >
                        <option value="Pagado">Pagado / Liquidado</option>
                        <option value="Pendiente">Pendiente de Pago</option>
                        <option value="Vencido">Obsoleto / Vencido</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Concepto de Gasto</label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Gasto sustentable e.g. Servidor, hosting, o suministros"
                      value={purConcepto}
                      onChange={(e) => setPurConcepto(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Monto Baseafecto (Subtotal)</label>
                    <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-sm">
                        {company.moneda === 'USD' ? '$' : 'S/.'}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="0.00"
                        value={purSubtotal || ''}
                        onChange={(e) => setPurSubtotal(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      />
                    </div>
                  </div>

                  {/* Calculated summary fields */}
                  {purSubtotal > 0 && (
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-650 space-y-1">
                      <div className="flex justify-between">
                        <span>Base Imponible:</span>
                        <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {purSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Impuesto ({taxRate * 100}%):</span>
                        <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {computedTax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-slate-800 border-t border-slate-200 pt-1">
                        <span>Total Obligación:</span>
                        <span>{company.moneda === 'USD' ? '$' : 'S/.'} {computedTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  {/* Attachment mock */}
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Adjuntar Factura PDF/XML (Simulado)</label>
                    <div className="flex gap-2 mt-1">
                      <input
                        type="text"
                        placeholder="e.g. FACTURA_DISGLOBAL_452.pdf"
                        value={simulatedPdfName}
                        onChange={(e) => setSimulatedPdfName(e.target.value)}
                        className="block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setSimulatedPdfName(`Factura_F001_${Math.floor(1000 + Math.random()*9000)}.pdf`)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 rounded-lg text-xs font-bold"
                      >
                        Generar
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-4 rounded-lg shadow text-sm cursor-pointer"
                  >
                    Registrar Compra Contable
                  </button>
                </form>
              )}
            </div>

            {/* List and search filtering views */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
                <h3 className="font-bold text-slate-900 text-lg">Historial de Transacciones de Compra</h3>

                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-48 text-xs">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar por factura o prov..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-3 py-2 border border-slate-300 rounded-lg w-full text-xs"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-slate-300 rounded-lg text-xs px-2 py-1 bg-white"
                  >
                    <option value="todos">Todos Estados</option>
                    <option value="Pagado">Pagados</option>
                    <option value="Pendiente">Pendientes</option>
                    <option value="Vencido">Vencidos</option>
                  </select>
                </div>
              </div>

              {filteredPurchases.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No se encontraron compras que coincidan con la búsqueda.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 font-semibold text-xs text-left">
                        <th className="px-3 py-2">Comprobante / Nro</th>
                        <th className="px-3 py-2">Fecha</th>
                        <th className="px-3 py-2">Gasto / Detalle</th>
                        <th className="px-3 py-2 text-right">Monto</th>
                        <th className="px-3 py-2 text-center">Estado</th>
                        <th className="px-3 py-2 text-right">Herramientas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPurchases.map((p) => {
                        const supplierName = suppliers.find(s => s.id === p.supplierId)?.nombre || 'Gasto Corporativo';
                        return (
                          <tr key={p.id} className="hover:bg-slate-50">
                            <td className="px-3 py-3">
                              <span className="font-bold text-slate-900 block">{p.facturaNumero}</span>
                              <span className="text-[11px] text-slate-500 block truncate max-w-[120px]">{supplierName}</span>
                            </td>
                            <td className="px-3 py-3 text-slate-500 text-xs whitespace-nowrap">
                              <Calendar className="h-3 w-3 inline text-slate-400 mr-1" />
                              {p.fecha}
                            </td>
                            <td className="px-3 py-3">
                              <p className="text-xs text-slate-600 font-medium truncate max-w-[160px]" title={p.concepto}>
                                {p.concepto}
                              </p>
                              {p.pdfUrl && (
                                <span className="text-[10px] text-emerald-600 font-mono flex items-center gap-0.5 mt-0.5 select-all">
                                  📂 {p.pdfUrl}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-3 text-right font-semibold text-sm text-slate-900 whitespace-nowrap">
                              {company.moneda === 'USD' ? '$' : 'S/.'} {p.total.toFixed(2)}
                            </td>
                            <td className="px-3 py-3 text-center whitespace-nowrap">
                              {p.estado === 'Pagado' && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 rounded-full border border-emerald-200">
                                  Cancelar
                                </span>
                              )}
                              {p.estado === 'Pendiente' && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-bold text-amber-700 bg-amber-50 rounded-full border border-amber-200">
                                  Pendiente
                                </span>
                              )}
                              {p.estado === 'Vencido' && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-bold text-rose-700 bg-rose-50 rounded-full border border-rose-200">
                                  Vencido
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-3 text-right space-x-1.5 whitespace-nowrap text-xs">
                              {p.estado !== 'Pagado' && (
                                <button
                                  onClick={() => onPayPurchase(p.id)}
                                  className="text-xs font-bold text-emerald-600 hover:text-emerald-800 transition"
                                >
                                  Pagar Factura
                                </button>
                              )}
                              <button
                                onClick={() => onDeletePurchase(p.id)}
                                className="text-xs text-rose-500 hover:text-rose-700 transition"
                                title="Borrar registro"
                              >
                                <Trash2 className="h-4 w-4 inline" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Suppliers Directory Tab */}
      {activeSubTab === 'proveedores' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm h-fit">
            <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center gap-1">
              <PlusCircle className="h-4.5 w-4.5 text-emerald-500" />
              Nuevo Proveedor
            </h3>
            <form onSubmit={handleSupplierSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Nombre del Proveedor / Comercial</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distribuidora del Sur"
                  value={supNombre}
                  onChange={(e) => setSupNombre(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">RUC / Registro de Identificación</label>
                <input
                  type="text"
                  required
                  maxLength={11}
                  placeholder="20608493102"
                  value={supRuc}
                  onChange={(e) => setSupRuc(e.target.value.replace(/[^0-9]/g, ''))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Correo Electrónico</label>
                <input
                  type="email"
                  placeholder="comercial@proveedor.com"
                  value={supCorreo}
                  onChange={(e) => setSupCorreo(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Teléfono de Contacto</label>
                <input
                  type="text"
                  placeholder="+51 910 203 405"
                  value={supTelefono}
                  onChange={(e) => setSupTelefono(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Dirección Local/Fiscal</label>
                <input
                  type="text"
                  placeholder="Pasaje Los Pinos 140, San Borja"
                  value={supDireccion}
                  onChange={(e) => setSupDireccion(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-lg shadow text-sm cursor-pointer"
              >
                Crear Proveedor
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2">
            <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Cartera de Proveedores de la Empresa</h3>

            {suppliers.length === 0 ? (
              <p className="text-slate-400 text-center py-12 text-sm">Sin proveedores cargados.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suppliers.map((s) => {
                  const companyPurchases = purchases.filter(p => p.supplierId === s.id);
                  const totalPurchased = companyPurchases.reduce((acc, curr) => acc + curr.total, 0);
                  
                  return (
                    <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{s.nombre}</h4>
                          <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-mono font-semibold text-slate-600 block mt-1 w-fit">RUC: {s.ruc}</span>
                        </div>
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          {companyPurchases.length} Facturas
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                        <p><strong>📍 Direcc:</strong> {s.direccion || 'No especificado'}</p>
                        <p><strong>📞 Tél:</strong> {s.telefono || 'No registrado'}</p>
                        <p><strong>✉️ Correo:</strong> {s.correo || 'No registrado'}</p>
                      </div>

                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between items-center text-xs text-slate-700 font-semibold">
                        <span>Total de Facturación:</span>
                        <span className="text-slate-900 font-bold">{company.moneda === 'USD' ? '$' : 'S/.'} {totalPurchased.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reports tab */}
      {activeSubTab === 'reportes' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monthly compras */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1">
                <BarChart3 className="h-4.5 w-4.5 text-blue-500" />
                Evolución de Compras Mensuales
              </h3>
              {reportData.byMes.length === 0 ? (
                <p className="text-slate-400 text-center py-10 text-xs">Sin registros que calcular.</p>
              ) : (
                <div className="space-y-3 pt-2">
                  {reportData.byMes.map((m, index) => {
                    const maxVal = Math.max(...reportData.byMes.map(v => v.val)) || 1;
                    const percent = Math.round((m.val / maxVal) * 100);

                    return (
                      <div key={index} className="space-y-1 text-xs">
                        <div className="flex justify-between items-center font-semibold text-slate-750">
                          <span>{m.mes}</span>
                          <span>{company.moneda === 'USD' ? '$' : 'S/.'} {m.val.toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3">
                          <div 
                            className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Provider compras shares */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1">
                <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-500" />
                Distribución de Egresos por Proveedor
              </h3>
              {reportData.byProveedor.length === 0 ? (
                <p className="text-slate-400 text-center py-10 text-xs">Sin registros contables.</p>
              ) : (
                <div className="space-y-3 pt-2">
                  {reportData.byProveedor.map((p, index) => {
                    const sumTotal = reportData.byProveedor.reduce((a, b) => a + b.val, 0) || 1;
                    const pct = Math.round((p.val / sumTotal) * 100);

                    return (
                      <div key={index} className="space-y-1 text-xs">
                        <div className="flex justify-between items-center font-semibold text-slate-750">
                          <span className="truncate max-w-[170px]">{p.name}</span>
                          <span className="text-slate-500">{pct}% ({company.moneda === 'USD' ? '$' : 'S/.'} {p.val.toFixed(2)})</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3">
                          <div 
                            className="bg-slate-900 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
