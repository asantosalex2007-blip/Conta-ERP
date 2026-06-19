import React, { useState, useMemo } from 'react';
import { Loan, LoanInstallment, Company } from '../types';
import { 
  Percent, Landmark, Coins, Plus, CheckCircle, 
  Clock, AlertTriangle, Calendar, Award, Trash2
} from 'lucide-react';

interface LoansProps {
  company: Company;
  loans: Loan[];
  installments: LoanInstallment[];
  onAddLoan: (loan: Omit<Loan, 'id' | 'companyId'>, customInstallments: LoanInstallment[]) => void;
  onDeleteLoan: (id: string) => void;
  onPayInstallment: (id: string) => void;
}

export default function Loans({
  company,
  loans,
  installments,
  onAddLoan,
  onDeleteLoan,
  onPayInstallment
}: LoansProps) {
  // Amortization form states
  const [loanBanco, setLoanBanco] = useState('');
  const [loanAcreedor, setLoanAcreedor] = useState('');
  const [loanMonto, setLoanMonto] = useState<number>(0);
  const [loanTasa, setLoanTasa] = useState<number>(0); // e.g. 9.5
  const [loanPlazo, setLoanPlazo] = useState<number>(6); // 6 months default
  const [loanInicio, setLoanInicio] = useState(new Date().toISOString().split('T')[0]);

  const handleCreateLoanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanBanco || !loanAcreedor || loanMonto <= 0 || loanTasa <= 0 || loanPlazo <= 0) {
      alert('Por favor complete todos los datos del préstamo.');
      return;
    }

    // French Amortization Calculation dynamically!
    const monthlyRate = (loanTasa / 100) / 12;
    const n = loanPlazo;
    const P = loanMonto;
    
    // Constant monthly fee formula
    const monthlyFee = (P * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
    
    const calculatedInstallments: LoanInstallment[] = [];
    let remainingBalance = P;

    // Build installment dates
    let currentDate = new Date(loanInicio);

    for (let i = 1; i <= n; i++) {
      currentDate.setMonth(currentDate.getMonth() + 1);
      const interestPayment = remainingBalance * monthlyRate;
      const principalPayment = monthlyFee - interestPayment;
      remainingBalance -= principalPayment;

      calculatedInstallments.push({
        id: `temp-${Date.now()}-${i}`,
        loanId: '', // Filled in app state handler
        numero: i,
        fechaVencimiento: currentDate.toISOString().split('T')[0],
        capital: parseFloat(principalPayment.toFixed(2)),
        interes: parseFloat(interestPayment.toFixed(2)),
        total: parseFloat(monthlyFee.toFixed(2)),
        estado: 'Pendiente'
      });
    }

    onAddLoan({
      banco: loanBanco,
      acreedor: loanAcreedor,
      monto: loanMonto,
      tasaInteres: loanTasa,
      fechaInicio: loanInicio,
      fechaVencimiento: currentDate.toISOString().split('T')[0],
      mesesPlazo: loanPlazo
    }, calculatedInstallments);

    setLoanBanco('');
    setLoanAcreedor('');
    setLoanMonto(0);
    setLoanTasa(0);
    alert('Crédito Bancario y Calendario de Cuotas creados e indexados.');
  };

  // Accrued interests list and summary metrics
  const activeStats = useMemo(() => {
    let pendingCapital = 0;
    let pendingInterest = 0;
    let totalPaidCapital = 0;

    installments.forEach(inst => {
      if (inst.estado === 'Pendiente') {
        pendingCapital += inst.capital;
        pendingInterest += inst.interes;
      } else {
        totalPaidCapital += inst.capital;
      }
    });

    return { pendingCapital, pendingInterest, totalPaidCapital };
  }, [installments]);

  return (
    <div className="space-y-6 font-sans">
      
      {/* Metrics board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 bg-red-50 text-red-600 rounded-xl">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Deuda Principal Pendiente</p>
            <p className="text-xl font-bold text-slate-900">
              {company.moneda === 'USD' ? '$' : 'S/.'} {activeStats.pendingCapital.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Ampliación de pasivo financiero</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-xl">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Interés por Devengar</p>
            <p className="text-xl font-semibold text-amber-700">
              {company.moneda === 'USD' ? '$' : 'S/.'} {activeStats.pendingInterest.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Costo por interés del capital prestado</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Amortización Amortizada</p>
            <p className="text-xl font-semibold text-emerald-700">
              {company.moneda === 'USD' ? '$' : 'S/.'} {activeStats.totalPaidCapital.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Capital devuelto y cancelado</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Loan Creation Form */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 h-fit">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1">
            <Plus className="h-4.5 w-4.5 text-emerald-500" />
            Adquisición de Nuevo Crédito
          </h3>

          <form onSubmit={handleCreateLoanSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Entidad Financiera (Banco)</label>
              <input
                type="text"
                required
                placeholder="e.g. Banco de Crédito BCP"
                value={loanBanco}
                onChange={(e) => setLoanBanco(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Acreedor / Sólidador</label>
              <input
                type="text"
                required
                placeholder="e.g. BCP S.A."
                value={loanAcreedor}
                onChange={(e) => setLoanAcreedor(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-850"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Monto Principal</label>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={loanMonto || ''}
                  onChange={(e) => setLoanMonto(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Tasa Anual (TEA %)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 10.5%"
                  value={loanTasa || ''}
                  onChange={(e) => setLoanTasa(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Meses Amortiz.</label>
                <input
                  type="number"
                  required
                  placeholder="6"
                  value={loanPlazo || ''}
                  onChange={(e) => setLoanPlazo(Math.max(1, parseInt(e.target.value) || 6))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Fecha Desembolso</label>
                <input
                  type="date"
                  required
                  value={loanInicio}
                  onChange={(e) => setLoanInicio(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
                />
              </div>
            </div>

            {/* Calculated Fee Previsualization */}
            {loanMonto > 0 && loanTasa > 0 && (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-600 font-mono space-y-1">
                <span className="font-bold text-slate-700 block uppercase mb-1 font-sans">Simulador Cuota Promedio</span>
                <p>Monto Préstamo: {company.moneda === 'USD' ? '$' : 'S/.'} {loanMonto.toFixed(2)}</p>
                <p>Plazo de cuotas: {loanPlazo} meses</p>
                <p className="text-sm font-black text-rose-600 border-t border-slate-200 mt-2 pt-2 font-sans">
                  Cuota Mensual Est.: {company.moneda === 'USD' ? '$' : 'S/.'}{' '}
                  {((loanMonto * ((loanTasa/100)/12) * Math.pow(1 + ((loanTasa/100)/12), loanPlazo)) / (Math.pow(1 + ((loanTasa/100)/12), loanPlazo) - 1)).toFixed(2)}
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-lg shadow text-xs cursor-pointer"
            >
              Registrar Mutuo e Intereses
            </button>
          </form>
        </div>

        {/* Existing active loans and amortization schedules */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2 space-y-6">
          <h3 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-3">Cartera de Préstamos Activos</h3>

          {loans.length === 0 ? (
            <p className="text-slate-400 text-center py-12 text-sm">No hay deudas crediticias contraídas.</p>
          ) : (
            <div className="space-y-6">
              {loans.map((loan) => {
                const loanInstallments = installments.filter(i => i.loanId === loan.id);
                const nextUnpaidInstallment = loanInstallments.find(i => i.estado === 'Pendiente');
                
                return (
                  <div key={loan.id} className="border border-slate-200 rounded-2xl p-4 bg-white shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div>
                        <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm sm:text-base">
                          <Landmark className="h-4.5 w-4.5 text-emerald-600" />
                          {loan.banco}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Acreedor: <strong className="text-slate-700">{loan.acreedor}</strong> | Plazo: {loan.mesesPlazo} meses
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-400 font-semibold uppercase">Monto Total Recibido</p>
                        <p className="text-lg font-semibold text-slate-900">
                          {company.moneda === 'USD' ? '$' : 'S/.'} {loan.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>

                    <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-xs text-amber-900 flex items-start gap-2">
                      <Clock className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>Vencimiento e Intereses:</strong> Tasa de {loan.tasaInteres}% TEA. El préstamo expira el{' '}
                        <strong>{loan.fechaVencimiento}</strong>.{' '}
                        {nextUnpaidInstallment ? (
                          <span>Próxima cuota pendiente vence el <strong className="underline">{nextUnpaidInstallment.fechaVencimiento}</strong> por {company.moneda === 'USD' ? '$' : 'S/.'} {nextUnpaidInstallment.total.toFixed(2)}.</span>
                        ) : (
                          <span className="text-emerald-700 font-bold block mt-0.5">🎉 ¡Préstamo completamente cancelado y solventado!.</span>
                        )}
                      </div>
                    </div>

                    {/* Installments table details */}
                    <div>
                      <p className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">Cronograma de Pagos (Fris)</p>
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-xs text-left">
                          <thead>
                            <tr className="bg-slate-50 font-bold text-slate-500 border-b border-slate-200">
                              <th className="px-3 py-1.5">Cuota</th>
                              <th className="px-3 py-1.5">Vencimiento</th>
                              <th className="px-3 py-1.5 text-right">Capital</th>
                              <th className="px-3 py-1.5 text-right">Interés</th>
                              <th className="px-3 py-1.5 text-right">Cobro Cuota</th>
                              <th className="px-3 py-1.5 text-center">Estado</th>
                              <th className="px-3 py-1.5 text-right">Amortizar</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {loanInstallments.map((inst) => (
                              <tr key={inst.id} className={`${inst.estado === 'Pagado' ? 'bg-slate-50' : 'bg-white'}`}>
                                <td className="px-3 py-2 font-bold text-slate-700">Cuota #{inst.numero}</td>
                                <td className="px-3 py-2 text-slate-450">{inst.fechaVencimiento}</td>
                                <td className="px-3 py-2 text-right">{company.moneda === 'USD' ? '$' : 'S/.'} {inst.capital.toFixed(2)}</td>
                                <td className="px-3 py-2 text-right text-amber-700">{company.moneda === 'USD' ? '$' : 'S/.'} {inst.interes.toFixed(2)}</td>
                                <td className="px-3 py-2 text-right font-black text-slate-800">{company.moneda === 'USD' ? '$' : 'S/.'} {inst.total.toFixed(2)}</td>
                                <td className="px-3 py-2 text-center">
                                  {inst.estado === 'Pagado' ? (
                                    <span className="bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded-full border border-emerald-200 text-[10px]">
                                      Pagado
                                    </span>
                                  ) : (
                                    <span className="bg-amber-50 text-amber-700 font-bold px-1.5 py-0.5 rounded-full border border-amber-200 text-[10px]">
                                      Pendiente
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-2 text-right">
                                  {inst.estado === 'Pendiente' ? (
                                    <button
                                      onClick={() => onPayInstallment(inst.id)}
                                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2 py-0.5 rounded text-[10px]"
                                    >
                                      Pagar Cuota
                                    </button>
                                  ) : (
                                    <span className="text-slate-400 font-bold text-[10px]">Liquidada</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Delete Loan button */}
                    <div className="flex justify-end pt-2 border-t border-slate-100">
                      <button
                        onClick={() => onDeleteLoan(loan.id)}
                        className="text-xs text-rose-500 hover:text-rose-700 font-bold inline-flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Dar de Baja Préstamo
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
