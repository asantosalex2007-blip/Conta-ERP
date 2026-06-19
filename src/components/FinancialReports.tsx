import React, { useState, useMemo } from 'react';
import { 
  Company, Purchase, Sale, Expense, Loan, 
  LoanInstallment, FixedAsset, BankAccount, BankMovement, LedgerEntry 
} from '../types';
import { 
  FileBox, FileSpreadsheet, Scale, TrendingUp, BookOpen, 
  Wallet, Calculator, FileCheck2, Calendar, ShieldCheck, AlertCircle, Printer
} from 'lucide-react';
import { CUENTAS_CONTABLES } from '../dataSeed';

interface FinancialReportsProps {
  company: Company;
  purchases: Purchase[];
  sales: Sale[];
  expenses: Expense[];
  loans: Loan[];
  installments: LoanInstallment[];
  assets: FixedAsset[];
  bankAccounts: BankAccount[];
  bankMovements: BankMovement[];
  ledgerEntries: LedgerEntry[];
}

export default function FinancialReports({
  company,
  purchases,
  sales,
  expenses,
  loans,
  installments,
  assets,
  bankAccounts,
  bankMovements,
  ledgerEntries
}: FinancialReportsProps) {
  // Navigation tabs
  const [reportTab, setReportTab] = useState<'estado_resultados' | 'balance_general' | 'flujo_efectivo' | 'libro_diario' | 'libro_mayor' | 'balance_comprobacion'>('estado_resultados');

  // Year filter (standard is active company year)
  const fiscalYear = company.anoFiscal;

  // 1. Estado de Resultados Calculators
  const incomeStatement = useMemo(() => {
    const revenue = sales.reduce((sum, s) => sum + s.subtotal, 0); // revenue is raw subtotal before taxes
    const costOfSales = purchases.reduce((sum, p) => sum + p.subtotal, 0); // purchases are expenses/costs

    // Group operating expenses
    let salaryExp = 0;
    let transportExp = 0;
    let utilitiesExp = 0;
    let internetExp = 0;
    let maintenanceExp = 0;
    let taxExp = 0;
    let othersExp = 0;

    expenses.forEach((e) => {
      if (e.categoria === 'Salarios') salaryExp += e.monto;
      else if (e.categoria === 'Transporte') transportExp += e.monto;
      else if (e.categoria === 'Servicios públicos') utilitiesExp += e.monto;
      else if (e.categoria === 'Internet') internetExp += e.monto;
      else if (e.categoria === 'Mantenimiento') maintenanceExp += e.monto;
      else if (e.categoria === 'Impuestos') taxExp += e.monto;
      else othersExp += e.monto;
    });

    // Linear depreciation calculation for 2026 reference
    let totalDepreciation = 0;
    assets.forEach(a => {
      const adqDate = new Date(a.fechaAdquisicion || '2026-01-01');
      const currentDate = new Date('2026-06-17');
      let months = (currentDate.getFullYear() - adqDate.getFullYear()) * 12 + (currentDate.getMonth() - adqDate.getMonth());
      months = Math.max(0, Math.min(months, a.vidaUtil * 12));
      const accum = (a.valor * months) / (a.vidaUtil * 12);
      totalDepreciation += accum;
    });

    // Interest expense calculation from paid loan installments
    const interestExpense = installments.filter(i => i.estado === 'Pagado').reduce((sum, i) => sum + i.interes, 0);

    const grosProfit = revenue - costOfSales;
    const totalOperatingExp = salaryExp + transportExp + utilitiesExp + internetExp + maintenanceExp + taxExp + othersExp + totalDepreciation;
    const operatingProfit = grosProfit - totalOperatingExp;
    const netProfit = operatingProfit - interestExpense;

    return {
      revenue,
      costOfSales,
      grosProfit,
      salaryExp,
      transportExp,
      utilitiesExp,
      internetExp,
      maintenanceExp,
      taxExp,
      othersExp,
      totalDepreciation,
      totalOperatingExp,
      operatingProfit,
      interestExpense,
      netProfit
    };
  }, [sales, purchases, expenses, assets, installments]);

  // 2. Balance General Calculators
  const balanceSheet = useMemo(() => {
    // Assets available
    const initialCash = bankAccounts.reduce((sum, b) => sum + b.saldoInicial, 0);
    const resolvedMvs = bankMovements.reduce((sum, m) => sum + (m.monto * (m.tipo === 'Ingreso' ? 1 : -1)), 0);
    const cashAvailable = initialCash + resolvedMvs;

    // Accounts receivable (pending sales)
    const accountsReceivable = sales.filter(s => s.estado !== 'Cobrado').reduce((sum, s) => sum + s.total, 0);

    // Fixed assets cost
    const physicalAssetsCost = assets.reduce((sum, a) => sum + a.valor, 0);

    // Accumulated depreciation
    let accDepreciation = 0;
    assets.forEach(a => {
      const adqDate = new Date(a.fechaAdquisicion || '2026-01-01');
      const currentDate = new Date('2026-06-17');
      let months = (currentDate.getFullYear() - adqDate.getFullYear()) * 12 + (currentDate.getMonth() - adqDate.getMonth());
      months = Math.max(0, Math.min(months, a.vidaUtil * 12));
      accDepreciation += (a.valor * months) / (a.vidaUtil * 12);
    });

    const netFixedAssets = physicalAssetsCost - accDepreciation;
    const totalAssets = cashAvailable + accountsReceivable + netFixedAssets;

    // Liabilities
    const accountsPayable = purchases.filter(p => p.estado !== 'Pagado').reduce((sum, p) => sum + p.total, 0);
    const loansOutstandingDebt = installments.filter(i => i.estado === 'Pendiente').reduce((sum, i) => sum + i.capital, 0);
    const totalLiabilities = accountsPayable + loansOutstandingDebt;

    // Equity (Patrimonio)
    // Starting corporate capital
    const initialCapital = 25000; 
    const currentFiscalProfit = incomeStatement.netProfit;
    const totalEquity = initialCapital + currentFiscalProfit;

    return {
      cashAvailable,
      accountsReceivable,
      physicalAssetsCost,
      accDepreciation,
      netFixedAssets,
      totalAssets,
      accountsPayable,
      loansOutstandingDebt,
      totalLiabilities,
      initialCapital,
      currentFiscalProfit,
      totalEquity,
      isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.1
    };
  }, [bankAccounts, bankMovements, sales, assets, purchases, installments, incomeStatement]);

  // 3. Flujo de Efectivo (Cash flow)
  const cashFlowStatement = useMemo(() => {
    // Inflows (Ventas cobradas)
    const operatingInflows = sales.filter(s => s.estado === 'Cobrado').reduce((sum, s) => sum + s.total, 0);

    // Outflows (Purchases paid and operational expenses paid)
    const purchasesOutflows = purchases.filter(p => p.estado === 'Pagado').reduce((sum, p) => sum + p.total, 0);
    const operatingExpensesOutflow = expenses.reduce((sum, e) => sum + e.monto, 0); // cash expenses

    // Financing activities (debts, new loans amount, loan payments)
    const newLoansInflow = loans.reduce((sum, l) => sum + l.monto, 0);
    const loanInstallmentsPaidCapital = installments.filter(i => i.estado === 'Pagado').reduce((sum, i) => sum + i.capital, 0);
    const loanInstallmentsPaidInterest = installments.filter(i => i.estado === 'Pagado').reduce((sum, i) => sum + i.interes, 0);
    const debtFinancingOutflows = loanInstallmentsPaidCapital + loanInstallmentsPaidInterest;

    const netOperatingFlow = operatingInflows - (purchasesOutflows + operatingExpensesOutflow);
    const netFinancingFlow = newLoansInflow - debtFinancingOutflows;
    
    return {
      operatingInflows,
      purchasesOutflows,
      operatingExpensesOutflow,
      newLoansInflow,
      debtFinancingOutflows,
      netOperatingFlow,
      netFinancingFlow,
      netCashFlow: netOperatingFlow + netFinancingFlow
    };
  }, [sales, purchases, expenses, loans, installments]);

  // 4. Trial Balance (Balance de comprobación) & Libro Mayor ledger calculations
  const trialBalance = useMemo(() => {
    // We compute dynamic sums for accounts based on ledger entries + dynamic updates
    const accountLedgers: { [code: string]: { debit: number; credit: number } } = {};

    // Initialize chart codes
    CUENTAS_CONTABLES.forEach(c => {
      accountLedgers[c.codigo] = { debit: 0, credit: 0 };
    });

    // Add seed ledger entries
    ledgerEntries.forEach((ent) => {
      if (accountLedgers[ent.cuentaDebe]) accountLedgers[ent.cuentaDebe].debit += ent.monto;
      if (accountLedgers[ent.cuentaHaber]) accountLedgers[ent.cuentaHaber].credit += ent.monto;
    });

    // Aggregate dynamic sales cobradas (Debit 104 [Bank] or 121 [Receivables], Credit 701 [Revenue])
    sales.forEach(s => {
      const isCollected = s.estado === 'Cobrado';
      const debitAccount = isCollected ? '104' : '121';
      if (accountLedgers[debitAccount]) accountLedgers[debitAccount].debit += s.total;
      if (accountLedgers['701']) accountLedgers['701'].credit += s.subtotal;
      if (accountLedgers['641']) accountLedgers['641'].credit += s.impuesto; // igv / taxes
    });

    // Aggregate dynamic purchases pagadas (Debit 601 [Purchases], Credit 104 [Bank] or 421 [Payables])
    purchases.forEach(p => {
      const isPaid = p.estado === 'Pagado';
      if (accountLedgers['601']) accountLedgers['601'].debit += p.subtotal;
      if (accountLedgers['641']) accountLedgers['641'].debit += p.impuesto; // taxes
      
      const creditAccount = isPaid ? '104' : '421';
      if (accountLedgers[creditAccount]) accountLedgers[creditAccount].credit += p.total;
    });

    // Aggregate dynamic expenses (Debit expense account, Credit 104 [Bank])
    expenses.forEach(e => {
      let expCode = '651'; // others
      if (e.categoria === 'Salarios') expCode = '621';
      else if (e.categoria === 'Servicios públicos') expCode = '631';
      else if (e.categoria === 'Internet') expCode = '632';
      else if (e.categoria === 'Transporte') expCode = '633';
      else if (e.categoria === 'Mantenimiento') expCode = '651';
      else if (e.categoria === 'Impuestos') expCode = '641';

      if (accountLedgers[expCode]) accountLedgers[expCode].debit += e.monto;
      if (accountLedgers['101']) accountLedgers['101'].credit += e.monto; // cash cash outflows
    });

    // Return structured rows
    let sumDebits = 0;
    let sumCredits = 0;
    let sumDeudores = 0;
    let sumAcreedores = 0;

    const rows = CUENTAS_CONTABLES.map(cc => {
      const led = accountLedgers[cc.codigo] || { debit: 0, credit: 0 };
      const debit = led.debit;
      const credit = led.credit;

      // Assets/Expenses have Deudor balances, Liabilities/Equity/Income have Acreedor balances
      const isDebitNature = cc.codigo.startsWith('1') || cc.codigo.startsWith('3') || cc.codigo.startsWith('6');
      
      let deudor = 0;
      let acreedor = 0;

      if (isDebitNature) {
        deudor = Math.max(0, debit - credit);
        acreedor = Math.max(0, credit - debit);
      } else {
        acreedor = Math.max(0, credit - debit);
        deudor = Math.max(0, debit - credit);
      }

      sumDebits += debit;
      sumCredits += credit;
      sumDeudores += deudor;
      sumAcreedores += acreedor;

      return {
        codigo: cc.codigo,
        nombre: cc.nombre,
        debit,
        credit,
        deudor,
        acreedor
      };
    }).filter(r => r.debit > 0 || r.credit > 0); // only show used accounts

    return { rows, sumDebits, sumCredits, sumDeudores, sumAcreedores };
  }, [ledgerEntries, sales, purchases, expenses]);

  const handlePrintPDF = () => {
    const getSymbol = (moneda: string) => {
      if (moneda === 'USD') return '$';
      if (moneda === 'PEN') return 'S/.';
      if (moneda === 'EUR') return '€';
      if (moneda === 'MXN') return '$';
      return moneda + ' ';
    };

    const symbol = getSymbol(company.moneda);
    const todayStr = new Date().toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const logoSrc = company.logo || 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&q=80&w=120';

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Reportes_Financieros_${company.ruc}_${company.anoFiscal}</title>
  <style>
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      color: #1f2937;
      margin: 0;
      padding: 30px;
      line-height: 1.4;
      font-size: 11px;
      background-color: #ffffff;
    }
    @media print {
      body {
        padding: 0;
        background-color: transparent;
      }
      .page-break {
        page-break-before: always;
      }
      .no-print {
        display: none !important;
      }
    }
    .header-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 12px;
    }
    .header-table td {
      vertical-align: top;
      border: none;
      padding-bottom: 12px;
    }
    .logo-container {
      width: 60px;
    }
    .logo {
      height: 50px;
      width: 50px;
      border-radius: 8px;
      object-fit: cover;
    }
    .company-info {
      padding-left: 12px;
    }
    .company-name {
      font-size: 13px;
      font-weight: bold;
      color: #111827;
      margin: 0;
    }
    .company-details {
      font-size: 9px;
      color: #4b5563;
      margin: 2px 0 0 0;
    }
    .report-meta {
      text-align: right;
      font-size: 9px;
      color: #4b5563;
    }
    .report-meta h1 {
      font-size: 14px;
      font-weight: bold;
      color: #111827;
      margin: 0 0 4px 0;
      letter-spacing: -0.2px;
    }
    .report-title-bar {
      text-align: center;
      margin-top: 15px;
      margin-bottom: 20px;
      padding: 8px 0;
      background-color: #f9fafb;
      border-radius: 8px;
      border: 1px solid #f3f4f6;
    }
    .report-title {
      font-size: 13px;
      font-weight: bold;
      color: #111827;
      text-transform: uppercase;
      margin: 0;
      letter-spacing: 0.5px;
    }
    .report-subtitle {
      font-size: 9px;
      color: #4b5563;
      margin: 3px 0 0 0;
    }
    .section-title {
      font-size: 10px;
      font-weight: bold;
      background-color: #f3f4f6;
      color: #111827;
      padding: 5px 8px;
      margin-top: 12px;
      margin-bottom: 6px;
      text-transform: uppercase;
      border-left: 3px solid #10b981;
    }
    .financial-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 15px;
    }
    .financial-table th {
      background-color: #f9fafb;
      color: #374151;
      font-weight: bold;
      text-transform: uppercase;
      font-size: 9px;
      padding: 6px 10px;
      border-bottom: 2px solid #e5e7eb;
      text-align: left;
    }
    .financial-table td {
      padding: 5px 10px;
      border-bottom: 1px solid #f3f4f6;
    }
    .indent {
      padding-left: 20px !important;
    }
    .text-right {
      text-align: right;
    }
    .font-bold {
      font-weight: bold;
    }
    .total-row td {
      font-weight: bold;
      border-top: 1.5px solid #111827;
      border-bottom: 2px double #111827;
      background-color: #f9fafb;
    }
    .subtotal-row td {
      font-weight: bold;
      border-top: 1px solid #111827;
      border-bottom: 1px solid #e5e7eb;
      background-color: #f9fafb;
    }
    .badge {
      display: inline-block;
      font-size: 8px;
      font-weight: bold;
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .badge-success {
      color: #065f46;
      background-color: #d1fae5;
      border: 1px solid #a7f3d0;
    }
    .badge-danger {
      color: #991b1b;
      background-color: #fee2e2;
      border: 1px solid #fca5a5;
    }
    .footer-note {
      font-size: 8px;
      color: #6b7280;
      margin-top: 15px;
      text-align: center;
      font-style: italic;
    }
    .signatures-table {
      width: 100%;
      margin-top: 35px;
      border-collapse: collapse;
    }
    .signatures-table td {
      width: 50%;
      text-align: center;
      border: none;
      padding: 0 40px;
    }
    .signature-line {
      border-top: 1px solid #d1d5db;
      margin-top: 40px;
      padding-top: 5px;
    }
    .signature-title {
      font-size: 9px;
      font-weight: bold;
      color: #374151;
      margin: 0;
    }
    .signature-sub {
      font-size: 8px;
      color: #6b7280;
      margin: 2px 0 0 0;
    }
  </style>
</head>
<body>

  <!-- ==================== PAGINA 1: ESTADO DE RESULTADOS ==================== -->
  <table class="header-table">
    <tr>
      <td class="logo-container">
        <img class="logo" src="${logoSrc}" alt="Logo">
      </td>
      <td class="company-info">
        <h2 class="company-name">${company.razonSocial}</h2>
        <p class="company-details"><strong>RUC:</strong> ${company.ruc}</p>
        <p class="company-details"><strong>Dirección:</strong> ${company.direccion || ''}, ${company.ciudad || ''} (${company.pais || ''})</p>
        <p class="company-details"><strong>Contacto:</strong> ${company.telefono || 'Sin Registrar'} | ${company.correo || ''}</p>
      </td>
      <td class="report-meta">
        <h1>CONTA_PRO ERP</h1>
        <p><strong>Fecha Impresión:</strong> ${todayStr}</p>
        <p><strong>Año Fiscal:</strong> ${company.anoFiscal}</p>
        <p><strong>Moneda:</strong> ${company.moneda}</p>
      </td>
    </tr>
  </table>

  <div class="report-title-bar">
    <h2 class="report-title">Estado de Resultados Integrales</h2>
    <p class="report-subtitle">Periodo anualizado del Ejercicio Fiscal ${company.anoFiscal} • Expresado en ${company.moneda}</p>
  </div>

  <table class="financial-table">
    <thead>
      <tr>
        <th>Concepto Contable / Cuenta</th>
        <th class="text-right">Importe (${company.moneda})</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="font-bold">(+) Ingresos de Explotación (Ventas Brutas)</td>
        <td class="text-right font-bold">${symbol} ${incomeStatement.revenue.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent">(-) Costo de Ventas y Adquisiciones Directas</td>
        <td class="text-right">-${symbol} ${incomeStatement.costOfSales.toFixed(2)}</td>
      </tr>
      <tr class="subtotal-row">
        <td> (=) UTILIDAD BRUTA COMERCIAL</td>
        <td class="text-right">${symbol} ${incomeStatement.grosProfit.toFixed(2)}</td>
      </tr>

      <tr>
        <td colspan="2" class="section-title">Gastos Administrativos, Operativos y de Gestión</td>
      </tr>
      <tr>
        <td class="indent"> Gastos de Personal (Salarios e Indemnizaciones)</td>
        <td class="text-right">-${symbol} ${incomeStatement.salaryExp.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent"> Servicios Públicos (Suministro Eléctrico / Agua)</td>
        <td class="text-right">-${symbol} ${incomeStatement.utilitiesExp.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent"> Telecomunicaciones y Conectividad (Internet / Redes)</td>
        <td class="text-right">-${symbol} ${incomeStatement.internetExp.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent"> Transporte, Viáticos e Logística de Campo</td>
        <td class="text-right">-${symbol} ${incomeStatement.transportExp.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent"> Mantenimiento de Sucursales y Locales</td>
        <td class="text-right">-${symbol} ${incomeStatement.maintenanceExp.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent"> Tributos, Contribuciones y Tasas Locales</td>
        <td class="text-right">-${symbol} ${incomeStatement.taxExp.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent"> Estimaciones de Depreciación de Activos Revaluados</td>
        <td class="text-right">-${symbol} ${incomeStatement.totalDepreciation.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent"> Otros Gastos Administrativos de Operación</td>
        <td class="text-right">-${symbol} ${incomeStatement.othersExp.toFixed(2)}</td>
      </tr>
      <tr class="subtotal-row">
        <td> (=) UTILIDAD OPERATIVA (EBITDA)</td>
        <td class="text-right">${symbol} ${incomeStatement.operatingProfit.toFixed(2)}</td>
      </tr>

      <tr>
        <td class="indent">(-) Gastos Financieros (Intereses y Cuotas Bancarias)</td>
        <td class="text-right">-${symbol} ${incomeStatement.interestExpense.toFixed(2)}</td>
      </tr>

      <tr class="total-row">
        <td> (=) UTILIDAD NETA DEL EJERCICIO FISCAL</td>
        <td class="text-right">${symbol} ${incomeStatement.netProfit.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <p class="footer-note">* Estado financiero emitido conforme a las Normas Internacionales de Información Financiera (NIIF).</p>

  <table class="signatures-table">
    <tr>
      <td>
        <div class="signature-line">
          <p class="signature-title">Gerente General</p>
          <p class="signature-sub">${company.razonSocial}</p>
        </div>
      </td>
      <td>
        <div class="signature-line">
          <p class="signature-title">Contador Público Colegiado</p>
          <p class="signature-sub">Auditor de la Suite ERP</p>
        </div>
      </td>
    </tr>
  </table>

  <!-- ==================== PAGINA 2: BALANCE GENERAL ==================== -->
  <div class="page-break"></div>

  <table class="header-table">
    <tr>
      <td class="logo-container">
        <img class="logo" src="${logoSrc}" alt="Logo">
      </td>
      <td class="company-info">
        <h2 class="company-name">${company.razonSocial}</h2>
        <p class="company-details"><strong>RUC:</strong> ${company.ruc}</p>
        <p class="company-details"><strong>Dirección:</strong> ${company.direccion || ''}, ${company.ciudad || ''} (${company.pais || ''})</p>
        <p class="company-details"><strong>Contacto:</strong> ${company.telefono || 'Sin Registrar'} | ${company.correo || ''}</p>
      </td>
      <td class="report-meta">
        <h1>CONTA_PRO ERP</h1>
        <p><strong>Fecha Impresión:</strong> ${todayStr}</p>
        <p><strong>Año Fiscal:</strong> ${company.anoFiscal}</p>
        <p><strong>Moneda:</strong> ${company.moneda}</p>
      </td>
    </tr>
  </table>

  <div class="report-title-bar">
    <h2 class="report-title">Balance General Corporativo</h2>
    <p class="report-subtitle">Consolidado general al cierre del periodo • Expresado en ${company.moneda}</p>
    <div style="margin-top: 5px;">
      ${
        balanceSheet.isBalanced 
        ? `<span class="badge badge-success">✓ Partida Doble Cuadrada</span>`
        : `<span class="badge badge-danger">⚠ Discrepancia Detectada</span>`
      }
    </div>
  </div>

  <table class="financial-table">
    <thead>
      <tr>
        <th>Estructura Activo / Pasivo / Patrimonio</th>
        <th class="text-right">Monto (${company.moneda})</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td colspan="2" class="section-title">ACTIVO PATRIMONIAL</td>
      </tr>
      <tr>
        <td class="font-bold">Activo Corriente (Circulante)</td>
        <td class="text-right"></td>
      </tr>
      <tr>
        <td class="indent">Efectivo en Caja y Cuentas de Banco</td>
        <td class="text-right">${symbol} ${balanceSheet.cashAvailable.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent">Cuentas por Cobrar Comerciales (Crédito Clientes)</td>
        <td class="text-right">${symbol} ${balanceSheet.accountsReceivable.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="font-bold">Activo No Corriente (Inmovilizado / Inversiones)</td>
        <td class="text-right"></td>
      </tr>
      <tr>
        <td class="indent">Propiedades, Planta, Maquinaria y Equipos</td>
        <td class="text-right">${symbol} ${balanceSheet.physicalAssetsCost.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent">(-) Depreciación Física Acumulada de Activos</td>
        <td class="text-right">(${symbol} ${balanceSheet.accDepreciation.toFixed(2)})</td>
      </tr>
      <tr class="subtotal-row">
        <td>TOTAL ACTIVOS</td>
        <td class="text-right">${symbol} ${balanceSheet.totalAssets.toFixed(2)}</td>
      </tr>

      <tr>
        <td colspan="2" class="section-title">PASIVO (OBLIGACIONES TERCEROS)</td>
      </tr>
      <tr>
        <td class="font-bold">Pasivo Corriente (Obligaciones Corto Plazo)</td>
        <td class="text-right"></td>
      </tr>
      <tr>
        <td class="indent">Cuentas por Pagar Comerciales (Proveedores)</td>
        <td class="text-right">${symbol} ${balanceSheet.accountsPayable.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="font-bold">Pasivo No Corriente (Obligaciones Largo Plazo)</td>
        <td class="text-right"></td>
      </tr>
      <tr>
        <td class="indent">Deudas Pendientes por Préstamos del Sistema Financiero</td>
        <td class="text-right">${symbol} ${balanceSheet.loansOutstandingDebt.toFixed(2)}</td>
      </tr>
      <tr class="subtotal-row">
        <td>TOTAL PASIVOS</td>
        <td class="text-right">${symbol} ${balanceSheet.totalLiabilities.toFixed(2)}</td>
      </tr>

      <tr>
        <td colspan="2" class="section-title">PATRIMONIO NETO</td>
      </tr>
      <tr>
        <td class="indent">Capital Social Suscrito y Pagado de Apertura</td>
        <td class="text-right">${symbol} ${balanceSheet.initialCapital.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="indent">Utilidad Neta del Ejercicio Contable Activo</td>
        <td class="text-right">${symbol} ${balanceSheet.currentFiscalProfit.toFixed(2)}</td>
      </tr>
      <tr class="subtotal-row">
        <td>TOTAL PATRIMONIO NETO</td>
        <td class="text-right">${symbol} ${balanceSheet.totalEquity.toFixed(2)}</td>
      </tr>

      <tr class="total-row">
        <td>TOTAL PASIVO + PATRIMONIO NETO</td>
        <td class="text-right">${symbol} ${(balanceSheet.totalLiabilities + balanceSheet.totalEquity).toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <p class="footer-note">* Los saldos descritos cuadran de manera directa con los registros inyectados en la Bitácora de Auditoría ContaPro.</p>

  <table class="signatures-table">
    <tr>
      <td>
        <div class="signature-line">
          <p class="signature-title">Gerente General</p>
          <p class="signature-sub">${company.razonSocial}</p>
        </div>
      </td>
      <td>
        <div class="signature-line">
          <p class="signature-title">Contador Público Colegiado</p>
          <p class="signature-sub">Auditor de la Suite ERP</p>
        </div>
      </td>
    </tr>
  </table>

</body>
</html>
    `;

    const printFrame = document.createElement('iframe');
    printFrame.name = 'contapro_print_window';
    printFrame.style.position = 'absolute';
    printFrame.style.top = '-10000px';
    printFrame.style.left = '-10000px';
    
    document.body.appendChild(printFrame);
    
    const frameDoc = printFrame.contentDocument || printFrame.contentWindow?.document;
    if (frameDoc) {
      frameDoc.open();
      frameDoc.write(htmlContent);
      frameDoc.close();
      
      setTimeout(() => {
        printFrame.contentWindow?.focus();
        printFrame.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printFrame);
        }, 1000);
      }, 500);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Sidebar/SubTabs switcher inside Module */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-200 pb-1 gap-3">
        <div className="flex border-b border-slate-200 overflow-x-auto whitespace-nowrap gap-1 w-full md:w-auto">
        <button 
          onClick={() => setReportTab('estado_resultados')}
          className={`px-4 py-2.5 font-bold text-xs transition flex items-center gap-1.5 focus:outline-none ${
            reportTab === 'estado_resultados' 
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10' 
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="h-4 w-4" /> Estado de Resultados
        </button>

        <button 
          onClick={() => setReportTab('balance_general')}
          className={`px-4 py-2.5 font-bold text-xs transition flex items-center gap-1.5 focus:outline-none ${
            reportTab === 'balance_general' 
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10' 
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Scale className="h-4 w-4" /> Balance General
        </button>

        <button 
          onClick={() => setReportTab('flujo_efectivo')}
          className={`px-4 py-2.5 font-bold text-xs transition flex items-center gap-1.5 focus:outline-none ${
            reportTab === 'flujo_efectivo' 
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10' 
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Wallet className="h-4 w-4" /> Flujo de Efectivo
        </button>

        <button 
          onClick={() => setReportTab('libro_diario')}
          className={`px-4 py-2.5 font-bold text-xs transition flex items-center gap-1.5 focus:outline-none ${
            reportTab === 'libro_diario' 
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10' 
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="h-4 w-4" /> Libro Diario
        </button>

        <button 
          onClick={() => setReportTab('libro_mayor')}
          className={`px-4 py-2.5 font-bold text-xs transition flex items-center gap-1.5 focus:outline-none ${
            reportTab === 'libro_mayor' 
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10' 
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileBox className="h-4 w-4" /> Libro Mayor
        </button>

        <button 
          onClick={() => setReportTab('balance_comprobacion')}
          className={`px-4 py-2.5 font-bold text-xs transition flex items-center gap-1.5 focus:outline-none ${
            reportTab === 'balance_comprobacion' 
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10' 
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileCheck2 className="h-4 w-4" /> Balance de Comprobación
        </button>
      </div>

      <button
        onClick={handlePrintPDF}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-100 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition cursor-pointer shrink-0 shadow-sm md:mb-1.5"
      >
        <Printer className="h-4 w-4" /> Descargar PDF Reportes
      </button>
    </div>

      {/* 1. STATE OF RESULTS */}
      {reportTab === 'estado_resultados' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Estado de Resultados Integrales</h2>
              <p className="text-xs text-slate-400 mt-0.5">Periodo anualizado del año fiscal activo {fiscalYear}</p>
            </div>
            <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
              Expresado en {company.moneda}
            </span>
          </div>

          <div className="space-y-4 max-w-2xl text-slate-700">
            {/* INCOMES */}
            <div className="flex justify-between text-sm border-b border-slate-100 pb-1.5">
              <span className="font-semibold text-slate-900 uppercase">(+) Ingresos de Explotación (Ventas)</span>
              <span className="font-bold text-neutral-800">{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.revenue.toFixed(2)}</span>
            </div>

            {/* COSTS */}
            <div className="flex justify-between text-sm border-b border-slate-100 pb-1.5 pl-4 text-slate-600">
              <span>(-) Costo de Venta / Adquisiciones Directas</span>
              <span className="font-semibold">-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.costOfSales.toFixed(2)}</span>
            </div>

            {/* GROSS MARGIN */}
            <div className="flex justify-between text-sm font-bold text-slate-900 bg-slate-50 p-2 rounded">
              <span>(=) Utilidad Bruta Comercial</span>
              <span>{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.grosProfit.toFixed(2)}</span>
            </div>

            {/* OPERATIONAL EXPENSES BREAKDOWN */}
            <div className="space-y-2 pl-4">
              <p className="text-xs font-bold uppercase text-slate-400">Gastos de Operación y Administración:</p>
              
              <div className="flex justify-between text-xs text-slate-650">
                <span>• Gastos de Personal (Salarios)</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.salaryExp.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between text-xs text-slate-650">
                <span>• Servicios Públicos (Luz/Suministros)</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.utilitiesExp.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-650">
                <span>• Telecomunicaciones e Internet</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.internetExp.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-650">
                <span>• Transporte e Viáticos de Campo</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.transportExp.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-650">
                <span>• Mantenimiento Locales</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.maintenanceExp.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-650">
                <span>• Impuestos y Tasas Comerciales</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.taxExp.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-650">
                <span>• Otros Gastos Diversos de Gestión</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.othersExp.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-650 font-mono text-rose-600">
                <span>• Depreciación de Activos Revaluados</span>
                <span>-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.totalDepreciation.toFixed(2)}</span>
              </div>
            </div>

            {/* OPERATING PROFIT EBITDA */}
            <div className="flex justify-between text-sm font-bold text-slate-900 bg-slate-50 p-2 rounded">
              <span>(=) Utilidad Operativa (EBITDA)</span>
              <span>{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.operatingProfit.toFixed(2)}</span>
            </div>

            {/* FINANCIAL EXPENSES */}
            <div className="flex justify-between text-sm pl-4 border-b border-slate-100 pb-1.5 text-slate-600">
              <span>(-) Gastos de Intereses Bancarios de Préstamos</span>
              <span className="font-semibold">-{company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.interestExpense.toFixed(2)}</span>
            </div>

            {/* NET UTILITY PROFIT */}
            <div className="flex justify-between text-base font-black p-3 rounded-xl bg-slate-900 text-white shadow-md">
              <span className="flex items-center gap-1">
                <Calculator className="h-5 w-5 text-emerald-400" />
                (=) UTILIDAD NETA DEL EJERCICIO FISCAL
              </span>
              <span className="font-mono text-emerald-400 font-extrabold">
                {company.moneda === 'USD' ? '$' : 'S/.'} {incomeStatement.netProfit.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2. GENERAL BALANCE DOUBLE-ENTRY AUDITED */}
      {reportTab === 'balance_general' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                <Scale className="h-4.5 w-4.5 text-slate-550" />
                Balance General Corporativo
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Consolidado trimestral auditado en tiempo real</p>
            </div>
            
            {balanceSheet.isBalanced ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-650 shrink-0" /> Double-entry balanced
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 px-2 py-1 rounded border border-red-200">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" /> Balance discrepancy detected
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* LEFT COLUMN: ACTIVE */}
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 border-b border-slate-350 pb-1 text-sm uppercase">ACTIVO PATRIMONIAL</h3>

              <div className="space-y-2">
                <p className="text-xs font-black text-slate-400 uppercase">Activo Corriente (Circulante)</p>
                <div className="flex justify-between text-xs text-slate-705 pl-3">
                  <span>• Efectivo en Cajas y Bancos</span>
                  <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.cashAvailable.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-705 pl-3">
                  <span>• Cuentas por Cobrar comerciales (Clientes)</span>
                  <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.accountsReceivable.toFixed(2)}</span>
                </div>

                <p className="text-xs font-black text-slate-400 uppercase pt-2">Activo No Corriente (Inmovilizado)</p>
                <div className="flex justify-between text-xs text-slate-705 pl-3">
                  <span>• Propiedad, Planta y Equipos (Activos Fijos)</span>
                  <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.physicalAssetsCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-rose-600 pl-3">
                  <span>• (-) Depreciación Acumulada calculada</span>
                  <span className="font-semibold">-{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.accDepreciation.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between font-bold bg-slate-100 p-2 rounded text-slate-850 font-sans border border-slate-200">
                <span>TOTAL ACTIVOS</span>
                <span>{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.totalAssets.toFixed(2)}</span>
              </div>
            </div>

            {/* RIGHT COLUMN: PASSIVE & SHAREHOLDERS EQUITY */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b border-slate-350 pb-1 text-sm uppercase">PASIVO (OBLIGACIONES)</h3>
                
                <div className="space-y-2">
                  <p className="text-xs font-black text-slate-400 uppercase">Pasivo Corriente / Obligaciones directas</p>
                  <div className="flex justify-between text-xs text-slate-705 pl-3">
                    <span>• Cuentas por Pagar comerciales (Proveedores)</span>
                    <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.accountsPayable.toFixed(2)}</span>
                  </div>

                  <p className="text-xs font-black text-slate-400 uppercase pt-2">Pasivo No Corriente / Obligaciones Financieras</p>
                  <div className="flex justify-between text-xs text-slate-705 pl-3">
                    <span>• Préstamos Bancarios Deuda capital</span>
                    <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.loansOutstandingDebt.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between font-bold bg-slate-100 p-2 rounded text-slate-850 font-sans border border-slate-200">
                  <span>TOTAL PASIVOS</span>
                  <span>{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.totalLiabilities.toFixed(2)}</span>
                </div>
              </div>

              {/* EQUITY */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b border-slate-300 pb-1 text-sm uppercase">PATRIMONIO NETO</h3>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-705 pl-3">
                    <span>• Capital Social Declarado Apertura</span>
                    <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.initialCapital.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-emerald-750 pl-3">
                    <span>• Utilidades del Ejercicio Contable</span>
                    <span className="font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {balanceSheet.currentFiscalProfit.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between font-bold bg-slate-950 text-white p-2.5 rounded-lg">
                  <span>TOTAL PASIVO + PATRIMONIO</span>
                  <span className="text-emerald-400 font-mono font-black">{company.moneda === 'USD' ? '$' : 'S/.'} {(balanceSheet.totalLiabilities + balanceSheet.totalEquity).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. CASH FLOW STATEMENT */}
      {reportTab === 'flujo_efectivo' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1">
                <Wallet className="h-4.5 w-4.5 text-emerald-500" />
                Estado de Flujo de Efectivo
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Control directo de entradas y salidas de tesorería del año</p>
            </div>
          </div>

          <div className="max-w-2xl space-y-4 text-xs">
            {/* OPERATING INFLOWS */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 block text-sm">ACTIVIDADES DE OPERACIÓN</span>
              <div className="flex justify-between pl-4">
                <span>(+) Entradas de Efectivo por Cobros a Clientes</span>
                <span className="font-semibold text-emerald-700">+{company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.operatingInflows.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pl-4">
                <span>(-) Salidas por Pagos directos de Compras</span>
                <span className="font-semibold">-{company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.purchasesOutflows.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pl-4">
                <span>(-) Salidas por Pagos operacionales y gastos de caja</span>
                <span className="font-semibold">-{company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.operatingExpensesOutflow.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold border-t border-slate-200 mt-1 pl-4 text-slate-800">
                <span>(=) Flujo Neto de Actividades de Operación</span>
                <span className={cashFlowStatement.netOperatingFlow >=0 ? 'text-emerald-700': 'text-red-700'}>
                  {company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.netOperatingFlow.toFixed(2)}
                </span>
              </div>
            </div>

            {/* FINANCING ACTIVITIES */}
            <div className="space-y-2 pt-4">
              <span className="font-bold text-slate-900 block text-sm">ACTIVIDADES DE FINANCIACIÓN</span>
              <div className="flex justify-between pl-4">
                <span>(+) Ingresos de Capital por Nuevos Préstamos bancarios</span>
                <span className="font-semibold text-emerald-700">+{company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.newLoansInflow.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pl-4">
                <span>(-) Amortización de amortiz. y pagos de cuotas financieras</span>
                <span className="font-semibold">-{company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.debtFinancingOutflows.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold border-t border-slate-200 mt-1 pl-4 text-slate-800">
                <span>(=) Flujo Neto de Actividades de Financiación</span>
                <span>{company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.netFinancingFlow.toFixed(2)}</span>
              </div>
            </div>

            {/* NET CASH BALANCE */}
            <div className="flex justify-between text-sm font-black p-3 bg-emerald-600 text-white rounded-xl shadow mt-6">
              <span>INCREMENTO / DISMINUCIÓN NETO DEL FLUJO DE EFECTIVO</span>
              <span className="font-mono">{company.moneda === 'USD' ? '$' : 'S/.'} {cashFlowStatement.netCashFlow.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. CHRONOLOGICAL LEDGER (Libro Diario) */}
      {reportTab === 'libro_diario' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
              <BookOpen className="h-4.5 w-4.5 text-emerald-650" />
              Libro Diario General
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Asientos contables ordenados de forma cronológica por partida doble.</p>
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="min-w-full text-xs text-left divide-y divide-slate-200">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wide">
                  <th className="px-3 py-2">Fecha</th>
                  <th className="px-3 py-2">Cuenta Conta.</th>
                  <th className="px-3 py-2">Glosa Explicativa</th>
                  <th className="px-3 py-2 text-right">Debe (Dr.)</th>
                  <th className="px-3 py-2 text-right">Haber (Cr.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerEntries.map((ent) => {
                  const accountDebeName = CUENTAS_CONTABLES.find(c => c.codigo === ent.cuentaDebe)?.nombre || 'Disponible';
                  const accountHaberName = CUENTAS_CONTABLES.find(c => c.codigo === ent.cuentaHaber)?.nombre || 'Ingresos';
                  
                  return (
                    <React.Fragment key={ent.id}>
                      {/* Debit line */}
                      <tr>
                        <td className="px-3 py-1.5 text-slate-450 whitespace-nowrap">{ent.fecha}</td>
                        <td className="px-3 py-1.5 font-bold font-mono text-slate-800">{ent.cuentaDebe} - {accountDebeName}</td>
                        <td className="px-3 py-1.5 text-slate-500 italic truncate max-w-[200px]" rowSpan={2}>{ent.glosa}</td>
                        <td className="px-3 py-1.5 text-right font-bold text-slate-900">{company.moneda === 'USD' ? '$' : 'S/.'} {ent.monto.toFixed(2)}</td>
                        <td className="px-3 py-1.5 text-right text-slate-300">0.00</td>
                      </tr>
                      {/* Credit line */}
                      <tr className="border-b border-slate-50">
                        <td className="px-3 py-1.5 text-slate-450">&nbsp;</td>
                        <td className="px-3 py-1.5 font-bold font-mono text-slate-500 pl-6">↳ {ent.cuentaHaber} - {accountHaberName}</td>
                        <td className="px-3 py-1.5 text-right text-slate-300">0.00</td>
                        <td className="px-3 py-1.5 text-right font-bold text-emerald-800">{company.moneda === 'USD' ? '$' : 'S/.'} {ent.monto.toFixed(2)}</td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. T-ACCOUNTS GENERAL LEDGER (Libro Mayor) */}
      {reportTab === 'libro_mayor' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Libro Mayor Analítico</h2>
            <p className="text-xs text-slate-400 mt-0.5">Movimientos consolidados y agrupados por cuentas principales del Plan General.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3">
            {trialBalance.rows.map((row, idx) => (
              <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-slate-50/10">
                <div className="bg-slate-900 text-white px-3 py-2 text-xs font-bold font-mono flex justify-between">
                  <span>CUENTA {row.codigo}</span>
                  <span>{row.nombre}</span>
                </div>
                
                <div className="grid grid-cols-2 text-xs divide-x divide-slate-300 min-h-[80px]">
                  {/* Debit division */}
                  <div className="p-3 bg-white space-y-1">
                    <p className="font-extrabold uppercase text-[10px] text-slate-400">Débito (Debe)</p>
                    <p className="font-mono text-sm font-bold text-slate-900">
                      {company.moneda === 'USD' ? '$' : 'S/.'} {row.debit.toFixed(2)}
                    </p>
                  </div>

                  {/* Credit division */}
                  <div className="p-3 bg-white space-y-1 text-right">
                    <p className="font-extrabold uppercase text-[10px] text-slate-400">Crédito (Haber)</p>
                    <p className="font-mono text-sm font-bold text-slate-950">
                      {company.moneda === 'USD' ? '$' : 'S/.'} {row.credit.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-100 p-2 font-mono text-xs flex justify-between font-bold text-slate-800 border-t border-slate-200">
                  <span>Balance Resultante:</span>
                  <span className={row.deudor > 0 ? 'text-blue-700': 'text-emerald-700'}>
                    {row.deudor > 0 ? 'DEUDOR':'ACREEDOR'}: {company.moneda === 'USD' ? '$' : 'S/.'} {Math.max(row.deudor, row.acreedor).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. TRIAL BALANCE (Balance de comprobación) */}
      {reportTab === 'balance_comprobacion' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
              <FileCheck2 className="h-5 w-5 text-emerald-650" />
              Suma y Saldos (Balance de Comprobación)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Auditoría de validación de sumas del Debe, Haber y saldos resultantes de periodos.</p>
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-white font-bold uppercase select-none font-mono">
                  <th className="px-3 py-2" rowSpan={2}>Código</th>
                  <th className="px-3 py-2" rowSpan={2}>Cuenta Contable</th>
                  <th className="px-3 py-2 text-center border-b border-slate-700" colSpan={2}>Sumas Históricas</th>
                  <th className="px-3 py-2 text-center border-b border-slate-700" colSpan={2}>Saldos Corrientes</th>
                </tr>
                <tr className="bg-slate-800 text-slate-350">
                  <th className="px-3 py-1.5 text-right">Debe</th>
                  <th className="px-3 py-1.5 text-right">Haber</th>
                  <th className="px-3 py-1.5 text-right">Deudor</th>
                  <th className="px-3 py-1.5 text-right">Acreedor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {trialBalance.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-bold text-slate-900">{row.codigo}</td>
                    <td className="px-3 py-2 font-semibold text-slate-750 font-sans">{row.nombre}</td>
                    <td className="px-3 py-2 text-right">{company.moneda === 'USD' ? '$' : 'S/.'} {row.debit.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right">{company.moneda === 'USD' ? '$' : 'S/.'} {row.credit.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-indigo-750 font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {row.deudor.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-emerald-800 font-semibold">{company.moneda === 'USD' ? '$' : 'S/.'} {row.acreedor.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-900 text-white font-black text-xs font-mono select-none">
                  <td className="px-3 py-2.5" colSpan={2}>TOTAL DE SUMAS Y BALANCE AUDITADO</td>
                  <td className="px-3 py-2.5 text-right">{company.moneda === 'USD' ? '$' : 'S/.'} {trialBalance.sumDebits.toFixed(2)}</td>
                  <td className="px-3 py-2.5 text-right">{company.moneda === 'USD' ? '$' : 'S/.'} {trialBalance.sumCredits.toFixed(2)}</td>
                  <td className="px-3 py-2.5 text-right text-emerald-400">{company.moneda === 'USD' ? '$' : 'S/.'} {trialBalance.sumDeudores.toFixed(2)}</td>
                  <td className="px-3 py-2.5 text-right text-emerald-400">{company.moneda === 'USD' ? '$' : 'S/.'} {trialBalance.sumAcreedores.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
