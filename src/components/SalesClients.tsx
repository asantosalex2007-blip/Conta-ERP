import React, { useState, useMemo } from 'react';
import { Client, Sale, Company } from '../types';
import { 
  Briefcase, Users, Plus, Receipt, PlusCircle, CheckCircle, 
  Clock, AlertTriangle, Search, FileText, Printer, Trash2, ChevronRight, X
} from 'lucide-react';

interface SalesClientsProps {
  company: Company;
  clients: Client[];
  sales: Sale[];
  onAddClient: (client: Omit<Client, 'id' | 'companyId'>) => void;
  onAddSale: (sale: Omit<Sale, 'id' | 'companyId'>) => void;
  onDeleteSale: (id: string) => void;
  onCollectSale: (id: string) => void;
}

interface InvoiceItem {
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
}

export default function SalesClients({
  company,
  clients,
  sales,
  onAddClient,
  onAddSale,
  onDeleteSale,
  onCollectSale
}: SalesClientsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'facturas' | 'clientes' | 'reportes'>('facturas');

  // Client States
  const [cliNombre, setCliNombre] = useState('');
  const [cliDoc, setCliDoc] = useState('');
  const [cliCorreo, setCliCorreo] = useState('');
  const [cliTelefono, setCliTelefono] = useState('');
  const [cliDireccion, setCliDireccion] = useState('');

  // Invoice States
  const [invClientId, setInvClientId] = useState('');
  const [invFactNo, setInvFactNo] = useState('');
  const [invFecha, setInvFecha] = useState(new Date().toISOString().split('T')[0]);
  const [invConcepto, setInvConcepto] = useState('');
  const [invEstado, setInvEstado] = useState<'Cobrado' | 'Pendiente' | 'Vencido'>('Cobrado');
  
  // Custom Dynamic Item Lines State!
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { descripcion: 'Servicio de Consultoría de Negocios', cantidad: 1, precioUnitario: 1000 }
  ]);
  const [curItemDesc, setCurItemDesc] = useState('');
  const [curItemCant, setCurItemCant] = useState<number>(1);
  const [curItemPrecio, setCurItemPrecio] = useState<number>(0);

  // Searches/Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');

  // Receipt Overlay modal
  const [selectedReceiptSale, setSelectedReceiptSale] = useState<Sale | null>(null);

  // Tax constants based on entity country
  const taxRate = company?.pais?.toLowerCase().includes('peru') || company?.ruc?.startsWith('20') ? 0.18 : 0.16;

  // Add line item to draft invoice
  const addDraftLineItem = () => {
    if (!curItemDesc || curItemCant <= 0 || curItemPrecio <= 0) {
      alert('Por favor ingrese una descripción, cantidad y precio válidos.');
      return;
    }
    setInvoiceItems([...invoiceItems, {
      descripcion: curItemDesc,
      cantidad: curItemCant,
      precioUnitario: curItemPrecio
    }]);
    setCurItemDesc('');
    setCurItemCant(1);
    setCurItemPrecio(0);
  };

  const removeDraftLineItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  // Calculate accumulated subtotal from dynamic lines or custom input
  const computedSubtotal = useMemo(() => {
    return invoiceItems.reduce((acc, curr) => acc + (curr.cantidad * curr.precioUnitario), 0);
  }, [invoiceItems]);

  const computedTax = parseFloat((computedSubtotal * taxRate).toFixed(2));
  const computedTotal = parseFloat((computedSubtotal * (1 + taxRate)).toFixed(2));

  // Submissions
  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliNombre || !cliDoc) {
      alert('Nombre y Documento RUC/DNI son necesarios.');
      return;
    }
    onAddClient({
      nombre: cliNombre,
      documento: cliDoc,
      correo: cliCorreo,
      telefono: cliTelefono,
      direccion: cliDireccion
    });
    setCliNombre('');
    setCliDoc('');
    setCliCorreo('');
    setCliTelefono('');
    setCliDireccion('');
    alert('Cliente creado exitosamente.');
  };

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invClientId || !invFactNo || computedSubtotal <= 0) {
      alert('Debe seleccionar cliente, proveer número de factura y registrar ítems.');
      return;
    }

    // Join item descriptions to form overall concept
    const finalConcept = invConcepto || invoiceItems.map(i => `${i.descripcion} (x${i.cantidad})`).join(', ');

    onAddSale({
      clientId: invClientId,
      facturaNumero: invFactNo,
      fecha: invFecha,
      concepto: finalConcept,
      subtotal: computedSubtotal,
      impuesto: computedTax,
      total: computedTotal,
      estado: invEstado,
      reciboUrl: `REC_TICKET_${invFactNo}.pdf`
    });

    setInvFactNo('');
    setInvConcepto('');
    setInvoiceItems([{ descripcion: 'Servicio de Consultoría General', cantidad: 1, precioUnitario: 500 }]);
    alert('Factura comercial y cuentas por cobrar asociadas registradas.');
  };

  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      const cliName = clients.find(c => c.id === s.clientId)?.nombre.toLowerCase() || '';
      const doc = s.facturaNumero.toLowerCase();
      const concept = s.concepto.toLowerCase();
      const q = searchQuery.toLowerCase();

      const matchesSearch = cliName.includes(q) || doc.includes(q) || concept.includes(q);
      const matchesStatus = statusFilter === 'todos' || s.estado === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [sales, clients, searchQuery, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    let cobradas = 0;
    let pendientes = 0;
    let vencidas = 0;

    sales.forEach((s) => {
      if (s.estado === 'Cobrado') {
        cobradas += s.total;
      } else if (s.estado === 'Pendiente') {
        pendientes += s.total;
      } else {
        vencidas += s.total;
      }
    });

    return { cobradas, pendientes, vencidas, totalVentas: cobradas + pendientes + vencidas };
  }, [sales]);

  // Client sales reports
  const clientReportSales = useMemo(() => {
    const table: { [name: string]: number } = {};
    sales.forEach((s) => {
      const c = clients.find(c => c.id === s.clientId)?.nombre || 'Cliente Genérico';
      table[c] = (table[c] || 0) + s.total;
    });
    return Object.entries(table).map(([name, sum]) => ({ name, sum }));
  }, [sales, clients]);

  return (
    <div className="space-y-6 font-sans">
      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveSubTab('facturas')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'facturas'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Receipt className="h-4.5 w-4.5" /> Facturación y Ventas
        </button>
        <button
          onClick={() => setActiveSubTab('clientes')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'clientes'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="h-4.5 w-4.5" /> Directorio de Clientes
        </button>
        <button
          onClick={() => setActiveSubTab('reportes')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'reportes'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase className="h-4.5 w-4.5" /> Reportes de Ingresos
        </button>
      </div>

      {activeSubTab === 'facturas' && (
        <div className="space-y-6">
          {/* Sales KPIs banners */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-slate-900 text-emerald-400">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ventas de Caja</p>
                <p className="text-lg font-bold text-slate-800">
                  {company.moneda === 'USD' ? '$' : 'S/.'} {stats.totalVentas.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cobradas Facturas</p>
                <p className="text-lg font-bold text-slate-800">
                  {company.moneda === 'USD' ? '$' : 'S/.'} {stats.cobradas.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cobros por Cobrar</p>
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
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cobros Vencidos</p>
                <p className="text-lg font-bold text-rose-600">
                  {company.moneda === 'USD' ? '$' : 'S/.'} {stats.vencidas.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Elegant multi-item line Invoice builder */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <PlusCircle className="h-4.5 w-4.5 text-emerald-500" />
                Nueva Factura Comercial
              </h3>

              {clients.length === 0 ? (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-sm text-amber-800">
                  Antes de crear una venta, añade clientes en la pestaña <strong>Directorio de Clientes</strong>.
                </div>
              ) : (
                <form onSubmit={handleSaleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Cliente / Cuenta</label>
                    <select
                      required
                      value={invClientId}
                      onChange={(e) => setInvClientId(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    >
                      <option value="">-- Elija un Cliente --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.nombre} - ({c.documento})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Nro de Factura</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. F001-00004"
                        value={invFactNo}
                        onChange={(e) => setInvFactNo(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Fecha de Emisión</label>
                      <input
                        type="date"
                        required
                        value={invFecha}
                        onChange={(e) => setInvFecha(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Condición del Cobro</label>
                    <select
                      value={invEstado}
                      onChange={(e) => setInvEstado(e.target.value as any)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    >
                      <option value="Cobrado">Cobrado / Entregado</option>
                      <option value="Pendiente">Pendiente de Pago</option>
                      <option value="Vencido">Moroso / Vencedero</option>
                    </select>
                  </div>

                  {/* Line item sub form */}
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-3">
                    <p className="text-xs font-black uppercase text-slate-450 tracking-wider">Agregar items / Servicios</p>
                    
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Descripción del ítem/servicio..."
                        value={curItemDesc}
                        onChange={(e) => setCurItemDesc(e.target.value)}
                        className="block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-semibold uppercase">Cantidad</label>
                          <input
                            type="number"
                            placeholder="1"
                            value={curItemCant}
                            onChange={(e) => setCurItemCant(Math.max(1, parseInt(e.target.value) || 1))}
                            className="block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-semibold uppercase">Precio Unitario</label>
                          <input
                            type="number"
                            placeholder="0.00"
                            value={curItemPrecio || ''}
                            onChange={(e) => setCurItemPrecio(Math.max(0, parseFloat(e.target.value) || 0))}
                            className="block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={addDraftLineItem}
                        className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold py-1 px-3 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Agregar Línea
                      </button>
                    </div>

                    {/* Draft listing of items */}
                    {invoiceItems.length > 0 && (
                      <div className="border-t border-slate-200 pt-2 space-y-1.5">
                        <p className="text-[10px] uppercase font-bold text-slate-400">Detalle de Líneas de Factura</p>
                        {invoiceItems.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs bg-white p-1.5 rounded border border-slate-150">
                            <span className="truncate max-w-[140px] font-medium text-slate-700">
                              {it.descripcion} <span className="text-slate-400">x{it.cantidad}</span>
                            </span>
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-slate-900">{(it.cantidad * it.precioUnitario).toFixed(2)}</span>
                              <button 
                                type="button" 
                                onClick={() => removeDraftLineItem(idx)}
                                className="text-red-500 hover:text-red-700 font-bold px-1"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Concepto Sintético (Opcional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Contrato 2026 / Hosting"
                      value={invConcepto}
                      onChange={(e) => setInvConcepto(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    />
                  </div>

                  {/* Calculated totals card */}
                  {computedSubtotal > 0 && (
                    <div className="bg-emerald-50/20 border border-emerald-200 p-3 rounded-xl text-xs space-y-1">
                      <div className="flex justify-between">
                        <span>Suma Subtotal:</span>
                        <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {computedSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Impuesto ({taxRate * 100}%):</span>
                        <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {computedTax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-black text-emerald-800 border-t border-emerald-250 pt-1">
                        <span>Total Emitido:</span>
                        <span>{company.moneda === 'USD' ? '$' : 'S/.'} {computedTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded-lg shadow text-sm cursor-pointer"
                  >
                    Generar Factura de Venta
                  </button>
                </form>
              )}
            </div>

            {/* Invoices List Display */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
                <h3 className="font-bold text-slate-900 text-lg">Historial de Ventas e Ingresos</h3>

                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-48 text-xs">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar cliente o factura..."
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
                    <option value="Cobrado">Cobrados</option>
                    <option value="Pendiente">Pendientes</option>
                    <option value="Vencido">Vencidos</option>
                  </select>
                </div>
              </div>

              {filteredSales.length === 0 ? (
                <p className="text-center py-12 text-slate-450 text-sm">No se encontraron cobros registrados.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-left font-semibold text-xs text-slate-500">
                        <th className="px-3 py-2">Comprobante</th>
                        <th className="px-3 py-2">Cliente / Detalle</th>
                        <th className="px-3 py-2 text-right">Monto Total</th>
                        <th className="px-3 py-2 text-center">Estado</th>
                        <th className="px-3 py-2 text-right">Herramientas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredSales.map((s) => {
                        const cliName = clients.find(c => c.id === s.clientId)?.nombre || 'Cliente Genérico';
                        return (
                          <tr key={s.id} className="hover:bg-slate-50">
                            <td className="px-3 py-3">
                              <span className="font-extrabold text-slate-900 block">{s.facturaNumero}</span>
                              <span className="text-[10px] text-slate-400 block">{s.fecha}</span>
                            </td>
                            <td className="px-3 py-3">
                              <span className="font-semibold text-slate-800 text-xs block">{cliName}</span>
                              <span className="text-[11px] text-slate-500 block truncate max-w-[200px]" title={s.concepto}>
                                {s.concepto}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-right font-bold text-slate-900 whitespace-nowrap text-sm">
                              {company.moneda === 'USD' ? '$' : 'S/.'} {s.total.toFixed(2)}
                            </td>
                            <td className="px-3 py-3 text-center whitespace-nowrap">
                              {s.estado === 'Cobrado' && (
                                <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 rounded-full border border-emerald-150">
                                  Cobrado
                                </span>
                              )}
                              {s.estado === 'Pendiente' && (
                                <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold text-amber-700 bg-amber-50 rounded-full border border-amber-150">
                                  Pendiente
                                </span>
                              )}
                              {s.estado === 'Vencido' && (
                                <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold text-rose-700 bg-rose-50 rounded-full border border-rose-150">
                                  Vencido
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-3 text-right whitespace-nowrap space-x-2">
                              <button
                                onClick={() => setSelectedReceiptSale(s)}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 font-bold rounded hover:bg-slate-200 text-xs text-slate-700 transition"
                                title="Ver recibo e imprimir"
                              >
                                <Printer className="h-3.5 w-3.5" /> Ver Recibo
                              </button>
                              
                              {s.estado !== 'Cobrado' && (
                                <button
                                  onClick={() => onCollectSale(s.id)}
                                  className="text-xs font-bold text-emerald-600 hover:text-emerald-800"
                                >
                                  Cobrar
                                </button>
                              )}
                              
                              <button
                                onClick={() => onDeleteSale(s.id)}
                                className="text-xs text-slate-400 hover:text-rose-600 transition"
                              >
                                <Trash2 className="h-3.5 w-3.5 inline" />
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

      {/* Clients management Tab */}
      {activeSubTab === 'clientes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm h-fit">
            <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center gap-1">
              <PlusCircle className="h-4.5 w-4.5 text-emerald-500" />
              Ingresar Nuevo Cliente
            </h3>

            <form onSubmit={handleClientSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Nombre / Razón Social del Cliente</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inversiones Beta S.A."
                  value={cliNombre}
                  onChange={(e) => setCliNombre(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">RUC / DNI / Régimen Fiscal</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 20124859301"
                  value={cliDoc}
                  onChange={(e) => setCliDoc(e.target.value.replace(/[^0-9]/g, ''))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Dirección de Envío / Fiscal</label>
                <input
                  type="text"
                  placeholder="e.g. Av. Larco 450, Miraflores"
                  value={cliDireccion}
                  onChange={(e) => setCliDireccion(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Correo Electrónico de Factura</label>
                <input
                  type="email"
                  placeholder="contable@cliente.pe"
                  value={cliCorreo}
                  onChange={(e) => setCliCorreo(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Teléfono de Enlace</label>
                <input
                  type="text"
                  placeholder="+51 987 654 321"
                  value={cliTelefono}
                  onChange={(e) => setCliTelefono(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-lg shadow text-sm cursor-pointer"
              >
                Agregar Cliente
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2">
            <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Cartera de Clientes Comerciales</h3>

            {clients.length === 0 ? (
              <p className="text-slate-400 text-center py-12 text-sm">Aún no hay clientes registrados.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {clients.map((c) => {
                  const clientSales = sales.filter(s => s.clientId === c.id);
                  const totalBilled = clientSales.reduce((sum, s) => sum + s.total, 0);

                  return (
                    <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{c.nombre}</h4>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-semibold block mt-1 w-fit">Doc/RUC: {c.documento}</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                          {clientSales.length} Ventas
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                        <p><strong>📍 Direcc:</strong> {c.direccion || 'Sin registrar'}</p>
                        <p><strong>📞 Tél:</strong> {c.telefono || 'Sin registrar'}</p>
                        <p><strong>✉️ Correo:</strong> {c.correo || 'Sin registrar'}</p>
                      </div>

                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between items-center text-xs text-slate-700 font-semibold">
                        <span>Billed Accum:</span>
                        <span className="text-emerald-700 font-bold">{company.moneda === 'USD' ? '$' : 'S/.'} {totalBilled.toFixed(2)}</span>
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
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-3">Distribución de Ingresos por Clientes</h3>
          {clientReportSales.length === 0 ? (
            <p className="text-center py-12 text-slate-450 text-sm">No hay datos representativos para calcular.</p>
          ) : (
            <div className="space-y-4">
              {clientReportSales.map((r, i) => {
                const totalIncomeSum = clientReportSales.reduce((acc, curr) => acc + curr.sum, 0) || 1;
                const percentage = Math.round((r.sum / totalIncomeSum) * 100);

                return (
                  <div key={i} className="space-y-1 text-sm">
                    <div className="flex justify-between items-center font-semibold text-slate-700">
                      <span>{r.name}</span>
                      <span className="text-slate-500">{percentage}% ({company.moneda === 'USD' ? '$' : 'S/.'} {r.sum.toFixed(2)})</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3">
                      <div 
                        className="bg-emerald-600 h-3 rounded-full transition-all duration-500" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Invoice electronic receipt mock Overlay */}
      {selectedReceiptSale && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden relative flex flex-col max-h-[90vh]">
            
            {/* Header control */}
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
              <span className="font-bold text-sm tracking-widest uppercase flex items-center gap-1.5">
                <FileText className="h-4.5 w-4.5 text-emerald-400" />
                Factura Electrónica de Venta
              </span>
              <button 
                onClick={() => setSelectedReceiptSale(null)}
                className="text-slate-400 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Receipt Printable Sheet Body */}
            <div className="p-6 md:p-8 space-y-6 overflow-y-auto text-xs text-slate-600 font-mono" id="printable-receipt">
              <div className="flex justify-between items-start gap-4 pb-4 border-b border-dashed border-slate-300">
                <div>
                  <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">{company.nombreComercial}</h4>
                  <p className="mt-1 font-semibold">RUC: {company.ruc}</p>
                  <p>{company.direccion}</p>
                  <p>{company.ciudad}, {company.pais}</p>
                </div>
                <div className="text-right">
                  <div className="border-2 border-slate-900 p-2 text-center rounded font-sans shrink-0 whitespace-nowrap">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Factura Contable</p>
                    <p className="text-sm font-black text-slate-900">{selectedReceiptSale.facturaNumero}</p>
                  </div>
                  <p className="mt-2 text-[11px]">Fecha: {selectedReceiptSale.fecha}</p>
                </div>
              </div>

              {/* Client Info block */}
              <div>
                <p className="font-bold text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">Cliente Adquiriente:</p>
                <p className="font-semibold text-slate-800 text-sm">
                  {clients.find(c => c.id === selectedReceiptSale.clientId)?.nombre || 'Cliente Registrado'}
                </p>
                <p>Nro Identific: {clients.find(c => c.id === selectedReceiptSale.clientId)?.documento}</p>
                <p>Dirección: {clients.find(c => c.id === selectedReceiptSale.clientId)?.direccion || 'S/N'}</p>
                <p>Email: {clients.find(c => c.id === selectedReceiptSale.clientId)?.correo || 'S/E'}</p>
              </div>

              {/* Line items details table */}
              <div>
                <p className="font-bold text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">Detalle de Operación:</p>
                <table className="w-full text-left font-mono">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-800 font-bold">
                      <th className="pb-1">Descripción / Concepto</th>
                      <th className="pb-1 text-right">Cant</th>
                      <th className="pb-1 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-2 pr-2 text-slate-800 font-semibold">{selectedReceiptSale.concepto}</td>
                      <td className="py-2 text-right">01</td>
                      <td className="py-2 text-right font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {selectedReceiptSale.subtotal.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Bottom tax calculation and stamp */}
              <div className="flex justify-between items-start pt-2 border-t border-dashed border-slate-300">
                {/* Visual stamp pad */}
                <div className="relative">
                  {selectedReceiptSale.estado === 'Cobrado' ? (
                    <div className="border-4 border-dashed border-emerald-500 text-emerald-500 font-bold uppercase rounded p-1.5 text-center text-xs tracking-widest rotate-[-6deg]">
                      ★★ LIBERADO / COBRADO ★★
                      <p className="text-[9px] mt-0.5 normal-case font-mono text-emerald-600">Simulación: Caja Cerrada</p>
                    </div>
                  ) : (
                    <div className="border-4 border-dashed border-amber-500 text-amber-500 font-bold uppercase rounded p-1.5 text-center text-xs tracking-widest rotate-[-6deg]">
                      ★★ PENDIENTE COBRO ★★
                    </div>
                  )}
                </div>

                <div className="text-right space-y-1 font-mono text-[11px]">
                  <p>Subtotal Gravado: {company.moneda === 'USD' ? '$' : 'S/.'} {selectedReceiptSale.subtotal.toFixed(2)}</p>
                  <p>Impuesto ({taxRate*100}%): {company.moneda === 'USD' ? '$' : 'S/.'} {selectedReceiptSale.impuesto.toFixed(2)}</p>
                  <p className="text-sm font-black text-slate-900 border-t border-slate-300 pt-1">
                    TOTAL NETO: {company.moneda === 'USD' ? '$' : 'S/.'} {selectedReceiptSale.total.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Simulated legal QR/Stamp info footer */}
              <div className="text-center pt-6 border-t border-dashed border-slate-200">
                <p className="text-[10px] font-sans text-slate-400">
                  REPRESENTACIÓN IMPRESA DE FACTURA ELECTRÓNICA DE CAJA INTEGRADA DE CONTAPRO ERP.
                </p>
                <p className="text-[9px] text-slate-400 mt-1 font-mono">
                  Código de control hash: cd6b79c37ae6851b6672323a
                </p>
              </div>
            </div>

            {/* Print action footer controls */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => alert('Simulación: Solicitado envío a impresora del sistema.')}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-md shrink-0 cursor-pointer"
              >
                Imprimir Factura (pdf)
              </button>
              <button
                onClick={() => setSelectedReceiptSale(null)}
                className="bg-slate-200 hover:bg-slate-300 font-bold text-xs text-slate-700 py-2 px-4 rounded-xl shrink-0"
              >
                Cerrar Recepción
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
