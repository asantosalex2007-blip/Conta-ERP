import React, { useMemo } from 'react';
import { 
  Company, Purchase, Sale, Expense, Loan, 
  LoanInstallment, FixedAsset, Client, Supplier, BankAccount 
} from '../types';
import { 
  TrendingUp, TrendingDown, Users, ShieldAlert, CreditCard, 
  Wallet, DollarSign, ArrowUpRight, Scale, BarChart3, Banknote
} from 'lucide-react';

interface DashboardProps {
  company: Company;
  purchases: Purchase[];
  sales: Sale[];
  expenses: Expense[];
  loans: Loan[];
  installments: LoanInstallment[];
  assets: FixedAsset[];
  clients: Client[];
  suppliers: Supplier[];
  bankAccounts: BankAccount[];
}

export default function Dashboard({
  company,
  purchases,
  sales,
  expenses,
  loans,
  installments,
  assets,
  clients,
  suppliers,
  bankAccounts
}: DashboardProps) {
  
  // KPI Calculations
  const kpis = useMemo(() => {
    // Current month references
    const currentDate = new Date('2026-06-17');
    const currentYear = currentDate.getFullYear();
    const currentMonthStr = `${currentYear}-06`; // June reference

    // Monthly Sales
    let salesThisMonth = 0;
    sales.forEach(s => {
      if (s.fecha.startsWith(currentMonthStr)) {
        salesThisMonth += s.total;
      }
    });

    // Monthly Expenses (purchases + basic operational expenses)
    let expensesThisMonth = 0;
    purchases.forEach(p => {
      if (p.fecha.startsWith(currentMonthStr)) {
        expensesThisMonth += p.total;
      }
    });
    expenses.forEach(e => {
      if (e.fecha.startsWith(currentMonthStr)) {
        expensesThisMonth += e.monto;
      }
    });

    // Accounts receivable pending total
    const receivables = sales.filter(s => s.estado !== 'Cobrado').reduce((sum, s) => sum + s.total, 0);

    // Accounts payable pending total
    const payables = purchases.filter(p => p.estado !== 'Pagado').reduce((sum, p) => sum + p.total, 0);

    // Net Profit
    const totalSalesRevenue = sales.reduce((sum, s) => sum + s.subtotal, 0);
    const totalPurchasesCost = purchases.reduce((sum, p) => sum + p.subtotal, 0);
    const totalOperatingExpensesCost = expenses.reduce((sum, e) => sum + e.monto, 0);
    const totalInterestExpenseCost = installments.filter(i => i.estado === 'Pagado').reduce((sum, i) => sum + i.interes, 0);
    
    let totalDepreciationCost = 0;
    assets.forEach(a => {
      const adqDate = new Date(a.fechaAdquisicion || '2026-01-01');
      let months = (currentDate.getFullYear() - adqDate.getFullYear()) * 12 + (currentDate.getMonth() - adqDate.getMonth());
      months = Math.max(0, Math.min(months, a.vidaUtil * 12));
      totalDepreciationCost += (a.valor * months) / (a.vidaUtil * 12);
    });

    const netProfit = totalSalesRevenue - totalPurchasesCost - totalOperatingExpensesCost - totalDepreciationCost - totalInterestExpenseCost;

    return {
      salesThisMonth,
      expensesThisMonth,
      receivables,
      payables,
      netProfit,
      activeClientsCount: clients.length,
      activeSuppliersCount: suppliers.length
    };
  }, [sales, purchases, expenses, installments, assets, clients, suppliers]);

  // Aggregate values monthly for trends charts (Jan to Dec 2026)
  const monthlyData = useMemo(() => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const codes = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];

    return codes.map((code, idx) => {
      const pfx = `2026-${code}`;
      
      // sales
      const sVal = sales.filter(s => s.fecha.startsWith(pfx)).reduce((sum, s) => sum + s.total, 0);
      
      // expenses
      const pVal = purchases.filter(p => p.fecha.startsWith(pfx)).reduce((sum, p) => sum + p.total, 0);
      const eVal = expenses.filter(e => e.fecha.startsWith(pfx)).reduce((sum, e) => sum + e.monto, 0);
      const totalExp = pVal + eVal;

      // bank flow
      const flow = sVal - totalExp;

      return {
        name: months[idx],
        ventas: sVal,
        gastos: totalExp,
        flujo: flow
      };
    });
  }, [sales, purchases, expenses]);

  // Maximum values for graph scaling
  const maxSalesExpenses = useMemo(() => {
    let maxVal = 1000;
    monthlyData.forEach(m => {
      if (m.ventas > maxVal) maxVal = m.ventas;
      if (m.gastos > maxVal) maxVal = m.gastos;
    });
    return maxVal * 1.1; // Add padding
  }, [monthlyData]);

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. KEY KPI CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Monthly Sales */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest block">Facturación del Mes</span>
              <p className="text-2xl font-bold text-white font-sans">
                {company.moneda === 'USD' ? '$' : 'S/.'} {kpis.salesThisMonth.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <TrendingUp className="h-5.5 w-5.5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-400">
            <span className="bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded font-extrabold uppercase">Junio 2026</span>
            <span>Ventas operativas netas</span>
          </div>
        </div>

        {/* Monthly Expenses */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest block">Consumo del Mes (Egresos)</span>
              <p className="text-2xl font-bold text-white font-sans">
                {company.moneda === 'USD' ? '$' : 'S/.'} {kpis.expensesThisMonth.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
              <TrendingDown className="h-5.5 w-5.5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-white/50">
            <span className="bg-white/5 border border-white/10 px-1.5 py-0.5 rounded font-extrabold uppercase text-white/60">Caja / Compras</span>
            <span>Costos e impuestos</span>
          </div>
        </div>

        {/* Dynamic Net Profit */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-sm relative overflow-hidden col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest block">Utilidad Neta Acumulada</span>
              <p className={`text-2xl font-bold font-sans ${kpis.netProfit >= 0 ? 'text-emerald-400': 'text-rose-400'}`}>
                {company.moneda === 'USD' ? '$' : 'S/.'} {kpis.netProfit.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <Wallet className="h-5.5 w-5.5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-white/40">
            <span className="bg-indigo-500/10 px-1.5 py-0.5 rounded font-bold text-indigo-300 uppercase">Añõ fiscal 2026</span>
            <span>Margen de beneficios neto</span>
          </div>
        </div>

        {/* Directory counters */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest block">Portafolio Comercial</span>
              <p className="text-2xl font-bold text-white font-sans">
                {kpis.activeClientsCount} Clientes
              </p>
              <p className="text-xs text-white/50 font-semibold">{kpis.activeSuppliersCount} Proveedores</p>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <Users className="h-5.5 w-5.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-white/50 font-medium">
            <span className="bg-indigo-500/10 px-1.5 py-0.5 rounded text-indigo-300 font-bold uppercase">Padrones</span>
            <span>Entidades fiscalizadas</span>
          </div>
        </div>

      </div>

      {/* 2. SECOND ROW: LIABILITIES AND ASSETS DANGER METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Accounts receivable (Cuentas por cobrar) */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl shrink-0 border border-emerald-500/20">
              <ArrowUpRight className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-white/40 uppercase tracking-wider">Cuentas por Cobrar Comerciales</p>
              <p className="text-[10px] text-white/50">Facturas pendientes de cobro de clientes</p>
            </div>
          </div>
          <p className="text-lg font-bold text-emerald-400 font-mono whitespace-nowrap">
            {company.moneda === 'USD' ? '$' : 'S/.'} {kpis.receivables.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Accounts payable (Cuentas por pagar) */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-rose-500/10 text-rose-450 rounded-xl shrink-0 border border-rose-500/20">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-white/40 uppercase tracking-wider">Cuentas por Pagar (Proveedores)</p>
              <p className="text-[10px] text-white/50">Obligaciones comerciales contraídas pendientes</p>
            </div>
          </div>
          <p className="text-lg font-bold text-rose-400 font-mono whitespace-nowrap">
            {company.moneda === 'USD' ? '$' : 'S/.'} {kpis.payables.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </p>
        </div>

      </div>

      {/* 3. EXECUTIVE GRAPHS GRID - IMMUNE TO HYDRATION BUGS (SVG HEAVY GRAPHING) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Monthly Sales vs Monthly Expenses Trend Chart */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-md space-y-4">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <div>
              <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-1.5 font-sans">
                <BarChart3 className="h-4.5 w-4.5 text-emerald-400" />
                Ventas vs Egresos Totales (Mensual)
              </h3>
              <p className="text-xs text-white/40">Consonancia contable del ejercicio 2026</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-white/50 select-none">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" /> Ventas
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full" /> Gastos
              </span>
            </div>
          </div>

          {/* SVG representation bar chart */}
          <div className="pt-2">
            <div className="relative h-64 w-full flex items-end justify-between border-b border-l border-white/10 px-4 pb-1 pt-6 text-white/40">
              
              {/* Y Axis Guide lines */}
              <div className="absolute inset-x-0 bottom-1/4 border-b border-dashed border-white/5 pointer-events-none" />
              <div className="absolute inset-x-0 bottom-2/4 border-b border-dashed border-white/5 pointer-events-none" />
              <div className="absolute inset-x-0 bottom-3/4 border-b border-dashed border-white/5 pointer-events-none" />

              {/* Data mapper bar tracks */}
              {monthlyData.map((m, idx) => {
                const salesHeightPct = Math.max(2, Math.round((m.ventas / maxSalesExpenses) * 100));
                const expensesHeightPct = Math.max(2, Math.round((m.gastos / maxSalesExpenses) * 100));

                return (
                  <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group px-0.5 relative">
                    
                    {/* Tooltip on hover */}
                    <div className="absolute -top-12 bg-[#09090D] border border-white/10 text-white p-1.5 rounded shadow text-[9px] font-mono transition-opacity duration-300 opacity-0 group-hover:opacity-100 z-10 pointer-events-none whitespace-nowrap min-w-[70px]">
                      <p className="text-emerald-400 font-sans">V: S/.{m.ventas.toFixed(0)}</p>
                      <p className="text-indigo-400 font-sans">G: S/.{m.gastos.toFixed(0)}</p>
                    </div>

                    <div className="flex items-end gap-1 px-1 h-full pt-12 items-stretch">
                      {/* Sales Bar */}
                      <div 
                        className="w-2 sm:w-3 bg-emerald-500 hover:bg-emerald-400 rounded-t-sm transition-all duration-500 ease-out cursor-pointer"
                        style={{ height: `${salesHeightPct}%` }}
                        title={`Ventas ${m.name}: S/. ${m.ventas}`}
                      />
                      {/* Expenses Bar */}
                      <div 
                        className="w-2 sm:w-3 bg-indigo-600 hover:bg-indigo-500 rounded-t-sm transition-all duration-500 ease-out cursor-pointer"
                        style={{ height: `${expensesHeightPct}%` }}
                        title={`Gastos ${m.name}: S/. ${m.gastos}`}
                      />
                    </div>
                    <span className="text-[10px] text-white/40 font-bold mt-1.5">{m.name}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-white/30 text-center mt-2.5 italic">Pasa el cursor por las columnas para observar los decimales auditados.</p>
          </div>
        </div>

        {/* Net Cash Flow (Flujo de Tesorería) curve chart */}
        <div className="bg-[#16161D] p-5 rounded-2xl border border-white/5 shadow-md space-y-4">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <div>
              <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-1.5">
                <Banknote className="h-4.5 w-4.5 text-indigo-400" />
                Flujo de Efectivo Neto Consolidado
              </h3>
              <p className="text-xs text-white/40">Inyecciones líquidas mensuales netas</p>
            </div>
          </div>

          {/* SVG visual line chart */}
          <div className="pt-2">
            <div className="relative h-64 w-full flex items-end justify-between border-b border-l border-white/10 px-4 pb-1 pt-6 text-xs text-white/40">
              
              {/* Center zero guide index */}
              <div className="absolute inset-x-0 bottom-2/4 border-b-2 border-dashed border-rose-500/20 pointer-events-none" />

              {monthlyData.map((m, idx) => {
                // Cash flow can be negative. Calculate height centered on 50%
                const maxFlowVal = Math.max(...monthlyData.map(v => Math.abs(v.flujo))) || 500;
                const flowRatio = m.flujo / maxFlowVal; // Ranges from -1 to 1
                const bottomPercent = 50 + (flowRatio * 50); // scales to 0%-100%

                return (
                  <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group px-0.5 relative">
                    
                    {/* Floating Node bubble representing cash flow */}
                    <div 
                      className={`absolute w-3 h-3 rounded-full border border-white/20 shadow-md transition-all duration-500 z-10 cursor-pointer ${
                        m.flujo >= 0 ? 'bg-emerald-500 shadow-md' : 'bg-red-500 shadow-md'
                      }`}
                      style={{ bottom: `calc(${bottomPercent}% - 6px)` }}
                    />

                    {/* Tooltip on hover */}
                    <div className="absolute bg-[#09090D] border border-white/10 text-white p-1 rounded shadow text-[9px] font-mono opacity-0 group-hover:opacity-100 z-20 pointer-events-none whitespace-nowrap -translate-y-12 shrink-0">
                      Flujo: S/. {m.flujo.toFixed(0)}
                    </div>

                    {/* Vertical guideline */}
                    <div className="absolute inset-y-0 w-0.5 bg-white/5 group-hover:bg-white/10 pointer-events-none" />

                    <span className="text-[10px] text-white/40 font-bold mt-1.5 absolute bottom-1">{m.name}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-white/30 mt-5 text-center font-sans">
              La línea central representa un <strong className="text-rose-400">Flujo Cero (Diferencia S/0.00)</strong>. Nodos rojos indican egresos superiores.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
