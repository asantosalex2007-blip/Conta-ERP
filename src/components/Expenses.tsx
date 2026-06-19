import React, { useState, useMemo } from 'react';
import { Expense, ExpenseCategory, Company } from '../types';
import { 
  PiggyBank, PlusCircle, AlertCircle, TrendingUp, Sparkles, 
  CreditCard, Calendar, Tag, Trash2, PieChart, BarChart3
} from 'lucide-react';

interface ExpensesProps {
  company: Company;
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id' | 'companyId'>) => void;
  onDeleteExpense: (id: string) => void;
}

export default function Expenses({
  company,
  expenses,
  onAddExpense,
  onDeleteExpense
}: ExpensesProps) {
  // Expense insertion form states
  const [expFecha, setExpFecha] = useState(new Date().toISOString().split('T')[0]);
  const [expCategoria, setExpCategoria] = useState<ExpenseCategory>('Otros');
  const [expDescripcion, setExpDescripcion] = useState('');
  const [expMonto, setExpMonto] = useState<number>(0);
  const [simulatedReceiptUrl, setSimulatedReceiptUrl] = useState('');
  
  // Search query
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('todas');

  // AI Categorizer Helper message State
  const [aiSuggestion, setAiSuggestion] = useState('');

  // Local dictionary for immediate smart categorization
  const handleSmartCategorize = () => {
    const desc = expDescripcion.toLowerCase().trim();
    if (!desc) {
      setAiSuggestion('Escribe una descripción primero para sugerirte la categoría.');
      return;
    }

    let detected: ExpenseCategory = 'Otros';
    
    if (desc.includes('planilla') || desc.includes('sueldo') || desc.includes('seguro') || desc.includes('pension') || desc.includes('salario') || desc.includes('aguinaldo') || desc.includes('vendedor')) {
      detected = 'Salarios';
    } else if (desc.includes('taxi') || desc.includes('vuelo') || desc.includes('bus') || desc.includes('viatico') || desc.includes('transporte') || desc.includes('pasaje') || desc.includes('gasolina') || desc.includes('peaje')) {
      detected = 'Transporte';
    } else if (desc.includes('luz') || desc.includes('agua') || desc.includes('telefon') || desc.includes('celular') || desc.includes('energia') || desc.includes('electricidad') || desc.includes('servicios publicos')) {
      detected = 'Servicios públicos';
    } else if (desc.includes('internet') || desc.includes('fibra') || desc.includes('hosting') || desc.includes('nube') || desc.includes('wifi') || desc.includes('cable') || desc.includes('aws') || desc.includes('software')) {
      detected = 'Internet';
    } else if (desc.includes('mantenimiento') || desc.includes('reparaci') || desc.includes('limpieza') || desc.includes('compu') || desc.includes('pintura') || desc.includes('repuesto') || desc.includes('soporte')) {
      detected = 'Mantenimiento';
    } else if (desc.includes('sunat') || desc.includes('impuesto') || desc.includes('renta') || desc.includes('tasa') || desc.includes('igv') || desc.includes('arancel') || desc.includes('detraccion')) {
      detected = 'Impuestos';
    }

    setExpCategoria(detected);
    setAiSuggestion(`✨ Inteligencia ContaPro: Sugerimos categoría "${detected}" basada en la glosa.`);
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDescripcion || expMonto <= 0) {
      alert('Por favor complete la descripción y el monto.');
      return;
    }

    onAddExpense({
      fecha: expFecha,
      categoria: expCategoria,
      descripcion: expDescripcion,
      monto: expMonto,
      comprobanteUrl: simulatedReceiptUrl || `COMPROBANTE_GASTO_${Math.floor(100 + Math.random()*900)}.pdf`
    });

    setExpDescripcion('');
    setExpMonto(0);
    setSimulatedReceiptUrl('');
    setAiSuggestion('');
    alert('Egreso contabilizado formalmente.');
  };

  // Filter listings
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const matchesSearch = e.descripcion.toLowerCase().includes(searchQuery.toLowerCase()) || e.categoria.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'todas' || e.categoria === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [expenses, searchQuery, categoryFilter]);

  // Statistics computations
  const stats = useMemo(() => {
    const total = expenses.reduce((acc, curr) => acc + curr.monto, 0);
    
    // Group categories
    const byCategory: { [key: string]: number } = {};
    expenses.forEach(e => {
      byCategory[e.categoria] = (byCategory[e.categoria] || 0) + e.monto;
    });

    return {
      total,
      byCategory: Object.entries(byCategory).map(([category, val]) => ({ category, val }))
    };
  }, [expenses]);

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 rounded-xl bg-orange-50 text-orange-600">
            <PiggyBank className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Flujo Consumido (Gastos)</p>
            <p className="text-xl font-bold text-slate-800">
              {company.moneda === 'USD' ? '$' : 'S/.'} {stats.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Egreso corriente del periodo fiscal {company.anoFiscal}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900 text-teal-400">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mayor Categoría de Gasto</p>
            <p className="text-lg font-bold text-slate-800 truncate">
              {stats.byCategory.length > 0 
                ? stats.byCategory.sort((a,b)=> b.val - a.val)[0].category 
                : 'Ninguno'
              }
            </p>
            <p className="text-xs font-semibold text-slate-500">
              {stats.byCategory.length > 0 
                ? `${company.moneda === 'USD' ? '$' : 'S/.'} ${stats.byCategory.sort((a,b)=> b.val - a.val)[0].val.toFixed(2)}`
                : 'No especificado'
              }
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 rounded-xl bg-blue-50 text-blue-600">
            <Tag className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Clasificaciones Activas</p>
            <p className="text-xl font-bold text-slate-800">
              {stats.byCategory.length} / 7 Categorías
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Categorizados según el Plan de Cuentas</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Entry Form */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
              <PlusCircle className="h-4.5 w-4.5 text-orange-500" />
              Contabilizar Caja / Gastos de Operación
            </h3>
          </div>

          <form onSubmit={handleExpenseSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Descripción o Glosa del Gasto</label>
              <input
                type="text"
                required
                placeholder="e.g. Planilla de operarios Junio"
                value={expDescripcion}
                onChange={(e) => setExpDescripcion(e.target.value)}
                onBlur={handleSmartCategorize} // Trigger auto assistant on blur!
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              />
              <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1 cursor-pointer" onClick={handleSmartCategorize}>
                <Sparkles className="h-3 w-3 text-amber-500" /> 
                ¿Deseas verificar con el clasificador inteligente? Haz clic aquí.
              </p>
            </div>

            {aiSuggestion && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-2 rounded-lg flex items-start gap-1.5 animate-pulse">
                <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{aiSuggestion}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Fecha Efectiva</label>
                <input
                  type="date"
                  required
                  value={expFecha}
                  onChange={(e) => setExpFecha(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Importe Gasto</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 text-sm">
                    {company.moneda === 'USD' ? '$' : 'S/.'}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={expMonto || ''}
                    onChange={(e) => setExpMonto(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Categoría Plan Gasto</label>
              <select
                required
                value={expCategoria}
                onChange={(e) => setExpCategoria(e.target.value as ExpenseCategory)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="Salarios">Salarios / Planilla</option>
                <option value="Transporte">Transporte / Viáticos</option>
                <option value="Servicios públicos">Servicios públicos (Luz/Agua)</option>
                <option value="Internet">Internet / Telecom / Hosting</option>
                <option value="Mantenimiento">Mantenimiento local</option>
                <option value="Impuestos">Impuestos (Sunat)</option>
                <option value="Otros">Otros (Útiles / Menores)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider">Cargar Comprobante / Ticket (Simulado)</label>
              <input
                type="text"
                placeholder="e.g. RECIBO_ELECTRONICO_LUZ_991.pdf"
                value={simulatedReceiptUrl}
                onChange={(e) => setSimulatedReceiptUrl(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-lg shadow text-sm cursor-pointer"
            >
              Confirmar Egreso en Libro
            </button>
          </form>
        </div>

        {/* Expenses List Panel */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Libro Detallado de Egresos</h3>
              <p className="text-xs text-slate-400 mt-0.5">Egresos corrientes por caja efectiva y bancos.</p>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Buscar glosa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-slate-300 rounded-lg text-xs px-2 py-1.5 w-full sm:w-36"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-slate-300 rounded-lg text-xs px-1.5 py-1 bg-white whitespace-nowrap"
              >
                <option value="todas">Todas Categorías</option>
                <option value="Salarios">Salarios</option>
                <option value="Transporte">Transporte</option>
                <option value="Servicios públicos">Servicios públicos</option>
                <option value="Internet">Internet</option>
                <option value="Mantenimiento">Mantenimiento</option>
                <option value="Impuestos">Impuestos</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
          </div>

          {filteredExpenses.length === 0 ? (
            <p className="text-center py-12 text-slate-400 text-sm">Sin egresos que coincidan.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left font-semibold text-xs text-slate-500">
                    <th className="px-3 py-2">Fecha</th>
                    <th className="px-3 py-2">Glosa o Concepto</th>
                    <th className="px-3 py-2">Categoría</th>
                    <th className="px-3 py-2 text-right">Importe</th>
                    <th className="px-3 py-2 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3 text-slate-500 text-xs whitespace-nowrap">
                        <Calendar className="h-3 w-3 inline text-slate-400 mr-1" />
                        {exp.fecha}
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-800 text-xs">
                        <p>{exp.descripcion}</p>
                        {exp.comprobanteUrl && (
                          <span className="text-[10px] text-orange-600 font-mono flex items-center">
                            📁 {exp.comprobanteUrl}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wider bg-orange-50 text-orange-700 border border-orange-100">
                          {exp.categoria}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                        {company.moneda === 'USD' ? '$' : 'S/.'} {exp.monto.toFixed(2)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={() => onDeleteExpense(exp.id)}
                          className="text-xs text-slate-400 hover:text-red-500 transition"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Visual categorical distribution summary */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
        <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-1.5 border-b border-slate-100 pb-2">
          <PieChart className="h-4.5 w-4.5 text-orange-500" />
          Proporción de Egresos de Flujo por Categorías de Presupuesto
        </h3>
        {stats.byCategory.length === 0 ? (
          <p className="text-slate-400 text-sm">Sin datos para graficar.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {stats.byCategory.map((cat, idx) => {
              const pct = Math.round((cat.val / stats.total) * 100);
              return (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-slate-700">{cat.category}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-orange-500 h-2.5" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-slate-900 font-bold mt-2">
                    {company.moneda === 'USD' ? '$' : 'S/.'} {cat.val.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
