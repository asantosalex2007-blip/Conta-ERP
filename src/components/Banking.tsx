import React, { useState, useMemo } from 'react';
import { BankAccount, BankMovement, Company } from '../types';
import { 
  DollarSign, Plus, Check, CheckCircle, RefreshCw, X, ArrowLeftRight,
  TrendingDown, TrendingUp, AlertCircle, Building2, HelpCircle
} from 'lucide-react';

interface BankingProps {
  company: Company;
  accounts: BankAccount[];
  movements: BankMovement[];
  onAddAccount: (acc: Omit<BankAccount, 'id' | 'companyId'>) => void;
  onAddMovement: (mvt: Omit<BankMovement, 'id'>) => void;
  onModifyMovementState: (mvtId: string, conciliated: boolean) => void;
  onTransferFunds: (sourceId: string, destId: string, amount: number, concept: string) => void;
}

export default function Banking({
  company,
  accounts,
  movements,
  onAddAccount,
  onAddMovement,
  onModifyMovementState,
  onTransferFunds
}: BankingProps) {
  const [activeSubTab, setActiveSubTab] = useState<'cuentas' | 'conciliacion' | 'transferencia'>('cuentas');

  // Account creation states
  const [accBanco, setAccBanco] = useState('');
  const [accNumero, setAccNumero] = useState('');
  const [accTipo, setAccTipo] = useState<'Corriente' | 'Ahorros'>('Corriente');
  const [accSaldo, setAccSaldo] = useState<number>(0);

  // Movement creation states
  const [mvtAccountId, setMvtAccountId] = useState('');
  const [mvtFecha, setMvtFecha] = useState(new Date().toISOString().split('T')[0]);
  const [mvtDesc, setMvtDesc] = useState('');
  const [mvtMonto, setMvtMonto] = useState<number>(0);
  const [mvtTipo, setMvtTipo] = useState<'Ingreso' | 'Egreso'>('Ingreso');

  // Transfer states
  const [transferOrigen, setTransferOrigen] = useState('');
  const [transferDestino, setTransferDestino] = useState('');
  const [transferMonto, setTransferMonto] = useState<number>(0);
  const [transferConcepto, setTransferConcepto] = useState('');

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accBanco || !accNumero || accSaldo < 0) {
      alert('Por favor complete los datos obligatorios.');
      return;
    }
    onAddAccount({
      nombreBanco: accBanco,
      numeroCuenta: accNumero,
      tipo: accTipo,
      saldoInicial: accSaldo
    });
    setAccBanco('');
    setAccNumero('');
    setAccSaldo(0);
    alert('Cuenta de tesorería incorporada en libros.');
  };

  const handleMovementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mvtAccountId || !mvtDesc || mvtMonto <= 0) {
      alert('Complete los datos del movimiento de caja.');
      return;
    }
    onAddMovement({
      accountId: mvtAccountId,
      fecha: mvtFecha,
      descripcion: mvtDesc,
      monto: mvtMonto,
      tipo: mvtTipo,
      conciliado: false
    });
    setMvtDesc('');
    setMvtMonto(0);
    alert('Movimiento de extracto pre-ingresado.');
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferOrigen || !transferDestino || transferMonto <= 0) {
      alert('Verifique las cuentas y el monto a transferir.');
      return;
    }
    if (transferOrigen === transferDestino) {
      alert('La cuenta origen y destino deben ser distintas.');
      return;
    }
    onTransferFunds(transferOrigen, transferDestino, transferMonto, transferConcepto || 'Traspaso de fondos interno');
    setTransferMonto(0);
    setTransferConcepto('');
    alert('Transferencia interbancaria consolidada exitosamente.');
  };

  // Helper calculation: Account book balance vs statement bank balance
  const accountBalances = useMemo(() => {
    const table: { [id: string]: { bookBalance: number; bankBalance: number } } = {};

    accounts.forEach(acc => {
      table[acc.id] = { bookBalance: acc.saldoInicial, bankBalance: acc.saldoInicial };
    });

    movements.forEach(m => {
      if (table[m.accountId]) {
        const factor = m.tipo === 'Ingreso' ? 1 : -1;
        // All movements affect book balance
        table[m.accountId].bookBalance += (m.monto * factor);
        
        // Only reconciled affect statement bank balance
        if (m.conciliado) {
          table[m.accountId].bankBalance += (m.monto * factor);
        }
      }
    });

    return table;
  }, [accounts, movements]);

  return (
    <div className="space-y-6 font-sans">
      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveSubTab('cuentas')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'cuentas'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="h-4.5 w-4.5" /> Tesorería y Caja
        </button>
        <button
          onClick={() => setActiveSubTab('conciliacion')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'conciliacion'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckCircle className="h-4.5 w-4.5" /> Conciliación Bancaria
        </button>
        <button
          onClick={() => setActiveSubTab('transferencia')}
          className={`px-5 py-2.5 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 ${
            activeSubTab === 'transferencia'
              ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50/10'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowLeftRight className="h-4.5 w-4.5" /> Transferencias
        </button>
      </div>

      {activeSubTab === 'cuentas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm h-fit">
            <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center gap-1.2 font-sans">
              <Plus className="h-4.5 w-4.5 text-emerald-500" />
              Nueva Cuenta Bancaria
            </h3>

            <form onSubmit={handleAccountSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400">Banco / Entidad Custodia</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scotiabank, Caja Trujillo"
                  value={accBanco}
                  onChange={(e) => setAccBanco(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400">Número de Cuenta</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 191-38495001-2"
                  value={accNumero}
                  onChange={(e) => setAccNumero(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400">Tipo de Contrato</label>
                  <select
                    value={accTipo}
                    onChange={(e) => setAccTipo(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    <option value="Corriente">Cte Corriente</option>
                    <option value="Ahorros">Cte Ahorros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400">Arqueo Inicial</label>
                  <input
                    type="number"
                    required
                    placeholder="0.00"
                    value={accSaldo || ''}
                    onChange={(e) => setAccSaldo(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-lg shadow text-sm cursor-pointer"
              >
                Aperturar Cuenta
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm lg:col-span-2 space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
              Cuentas Liquidativas Registradas (Arqueo Disponible)
            </h3>

            {accounts.length === 0 ? (
              <p className="text-slate-400 text-center py-12 text-sm">No hay cuentas de tesorería asociadas.</p>
            ) : (
              <div className="space-y-4">
                {accounts.map(acc => {
                  const bDetails = accountBalances[acc.id] || { bookBalance: acc.saldoInicial, bankBalance: acc.saldoInicial };
                  return (
                    <div key={acc.id} className="p-4 rounded-xl border border-slate-200 bg-white grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-450 bg-slate-100 px-2 py-0.5 rounded">
                          {acc.tipo} - {acc.numeroCuenta}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm sm:text-base mt-1">{acc.nombreBanco}</h4>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase block">Saldo según Libro Diario</span>
                        <p className="text-sm font-bold text-slate-900">
                          {company.moneda === 'USD' ? '$' : 'S/.'} {bDetails.bookBalance.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </p>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase block">Saldo según Extracto Ext.</span>
                        <p className="text-sm font-bold text-emerald-700">
                          {company.moneda === 'USD' ? '$' : 'S/.'} {bDetails.bankBalance.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </p>
                        {bDetails.bookBalance !== bDetails.bankBalance && (
                          <span className="text-[10px] text-amber-600 font-bold block">🚨 Diferencia por conciliación</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reconciliation module, an absolute masterpiece matchmaker */}
      {activeSubTab === 'conciliacion' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
              Mesa Conciliadora de Tesorería
            </h3>
            
            <p className="text-xs text-slate-500">
              Usa este panel interactivo para conciliar transacciones bancarias en tiempo real. 
              Selecciona del extracto físico las filas que coincidan exactamente con tu contabilidad interna.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-y border-slate-100 py-4">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Transacciones</span>
                <p className="text-lg font-bold text-slate-900">{movements.length} Movimientos</p>
              </div>
              <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-600">Reconciliadas</span>
                <p className="text-lg font-bold">{movements.filter(m => m.conciliado).length} Conciliados</p>
              </div>
              <div className="bg-amber-50 text-amber-800 p-3 rounded-lg border border-amber-200">
                <span className="text-[10px] uppercase font-bold text-amber-600 font-sans">Por Match</span>
                <p className="text-lg font-bold">{movements.filter(m => !m.conciliado).length} Pendientes</p>
              </div>
            </div>

            {/* Quick inject transaction form for extract matching */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-500">Registrar Apunte Extraordinario en extracto</h4>
              
              <form onSubmit={handleMovementSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="text-[10px] font-bold text-slate-500">Cuenta</label>
                  <select
                    value={mvtAccountId}
                    onChange={(e) => setMvtAccountId(e.target.value)}
                    required
                    className="block w-full mt-1 border border-slate-300 rounded text-xs px-2 py-1 bg-white"
                  >
                    <option value="">-- Cuenta --</option>
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.nombreBanco}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500">Importe</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={mvtMonto || ''}
                    onChange={(e) => setMvtMonto(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="block w-full mt-1 border border-slate-300 rounded text-xs px-2 py-1 bg-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500">Concepto</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cobro comisión banco"
                    value={mvtDesc}
                    onChange={(e) => setMvtDesc(e.target.value)}
                    className="block w-full mt-1 border border-slate-300 rounded text-xs px-2 py-1 bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-1.5 px-3 rounded text-center cursor-pointer"
                >
                  Insertar Fila
                </button>
              </form>
            </div>

            {/* Matching Interactive grid table */}
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left divide-y divide-slate-200">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold">
                    <th className="px-3 py-2">Fila Extracto ID</th>
                    <th className="px-3 py-2">Fecha</th>
                    <th className="px-3 py-2">Descripción Bancaria</th>
                    <th className="px-3 py-2">Importe</th>
                    <th className="px-3 py-2 text-center">Estado Auditor</th>
                    <th className="px-3 py-2 text-right">Conciliar match</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movements.map((move) => {
                    const accName = accounts.find(a => a.id === move.accountId)?.nombreBanco || 'Tesorería Fija';
                    return (
                      <tr 
                        key={move.id} 
                        className={`hover:bg-slate-50 border-l-4 ${
                          move.conciliado 
                            ? 'bg-emerald-500/5 border-l-emerald-500' 
                            : 'bg-white border-l-amber-400'
                        }`}
                      >
                        <td className="px-3 py-3 font-mono text-[10px] text-slate-450">{move.id}</td>
                        <td className="px-3 py-3 text-slate-600">{move.fecha}</td>
                        <td className="px-3 py-3 font-semibold">
                          <p className="text-slate-900">{move.descripcion}</p>
                          <span className="text-[9px] text-slate-400 font-normal">Cuenta: {accName}</span>
                        </td>
                        <td className="px-3 py-3 font-bold text-slate-900">
                          <span className={move.tipo === 'Ingreso' ? 'text-emerald-700' : 'text-slate-850'}>
                            {move.tipo === 'Ingreso' ? '+' : '-'} {company.moneda === 'USD' ? '$' : 'S/.'} {move.monto.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center whitespace-nowrap">
                          {move.conciliado ? (
                            <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wide">
                              ✓ MATCHED IN LEDGER
                            </span>
                          ) : (
                            <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wide animate-pulse">
                              ⏳ UNMATCHED DISCORD
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            onClick={() => onModifyMovementState(move.id, !move.conciliado)}
                            className={`font-semibold px-2.5 py-1 rounded text-[10px] cursor-pointer ${
                              move.conciliado 
                                ? 'bg-slate-200 hover:bg-slate-300 text-slate-700' 
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                            }`}
                          >
                            {move.conciliado ? 'Deshacer' : 'Calzar matching'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

      {/* Internal Transfers Module */}
      {activeSubTab === 'transferencia' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm max-w-xl mx-auto space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5 pb-1">
              <ArrowLeftRight className="h-4.5 w-4.5 text-emerald-500" />
              Transferir Fondos entre Cuentas Internas
            </h3>
            <p className="text-xs text-slate-500">
              Traspasa liquidez de manera segura. Se registrarán simultáneamente un egreso de origen y un ingreso en destino.
            </p>
          </div>

          <form onSubmit={handleTransferSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400">Cuenta de Origen (Dedición)</label>
              <select
                required
                value={transferOrigen}
                onChange={(e) => setTransferOrigen(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">-- Origen --</option>
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>{a.nombreBanco} - [Disponible: {company.moneda === 'USD' ? '$' : 'S/.'} {(accountBalances[a.id]?.bookBalance || a.saldoInicial).toFixed(2)}]</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400">Cuenta de Destino (Inyección)</label>
              <select
                required
                value={transferDestino}
                onChange={(e) => setTransferDestino(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">-- Destino --</option>
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>{a.nombreBanco} - [Disponible: {company.moneda === 'USD' ? '$' : 'S/.'} {(accountBalances[a.id]?.bookBalance || a.saldoInicial).toFixed(2)}]</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400">Monto del Traspaso</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-sm">
                  {company.moneda === 'USD' ? '$' : 'S/.'}
                </span>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={transferMonto || ''}
                  onChange={(e) => setTransferMonto(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 font-sans">Motivo o Referencia</label>
              <input
                type="text"
                placeholder="Fondo de amortización de Gastos Chicos"
                value={transferConcepto}
                onChange={(e) => setTransferConcepto(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-lg shadow text-center cursor-pointer text-sm"
            >
              Confirmar Traspaso de Fondos
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
