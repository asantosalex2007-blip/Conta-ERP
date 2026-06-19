import React, { useState, useMemo } from 'react';
import { AuditLog } from '../types';
import { Activity, Search, Filter, Download, Trash, RefreshCw, AlertCircle } from 'lucide-react';

interface SystemLogProps {
  logs: AuditLog[];
  onClearLogs?: () => void;
  activeCompanyCurrency?: string;
}

export default function SystemLog({ logs, onClearLogs }: SystemLogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState('Todos');

  // Available modules for filtering based on log entries
  const modulesList = useMemo(() => {
    const mods = new Set<string>();
    logs.forEach(log => {
      if (log.modulo) mods.add(log.modulo);
    });
    return ['Todos', ...Array.from(mods)];
  }, [logs]);

  // Filter logs based on search term and module
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.usuario.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.accion.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.ip.includes(searchTerm);
      
      const matchesModule = moduleFilter === 'Todos' || log.modulo === moduleFilter;
      
      return matchesSearch && matchesModule;
    });
  }, [logs, searchTerm, moduleFilter]);

  // Simulate exporting logs
  const handleExportCSV = () => {
    // Generate a CSV block
    const headers = 'ID,Usuario,Accion,Modulo,Fecha,Hora,IP\n';
    const rows = filteredLogs.map(l => 
      `"${l.id}","${l.usuario}","${l.accion.replace(/"/g, '""')}","${l.modulo}","${l.fecha}","${l.hora}","${l.ip}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bitacora_auditoria_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="h-5.5 w-5.5 text-indigo-400" />
              Bitácora del Sistema y Trazabilidad Operativa
            </h2>
            <p className="text-xs text-white/50 mt-1">
              Registro inmutable de inicio de sesión, creación, edición, y descargas del sistema contable ContaPro.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#818CF8] bg-indigo-500/10 border border-indigo-500/20 rounded-lg hover:bg-indigo-500/20 transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> Exportar CSV
            </button>
            {onClearLogs && (
              <button
                onClick={onClearLogs}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg hover:bg-rose-500/20 transition cursor-pointer"
                title="Limpiar Registro para Mantenimiento"
              >
                <Trash className="h-3.5 w-3.5" /> Depurar Logs
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-5">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-white/45 pointer-events-none">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por usuario, acción ejecutada o IP contable..."
              className="w-full text-xs pl-9 pr-4 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="h-4 w-4 text-white/40 shrink-0" />
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="w-full md:w-48 text-xs px-3 py-2 bg-[#121217] border border-white/10 rounded-lg text-white"
            >
              {modulesList.map((m) => (
                <option key={m} value={m}>{m === 'Todos' ? 'Todos los Módulos' : m}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main logs list */}
      <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-white/5 text-white/40 uppercase font-bold tracking-wider">
                <th className="p-4 w-28">Fecha - Hora</th>
                <th className="p-4 w-48">Auditores / Entidad</th>
                <th className="p-4 w-32">Módulo</th>
                <th className="p-4">Acción Ejecutada</th>
                <th className="p-4 w-36 font-mono text-center">Firma IP</th>
                <th className="p-4 w-24 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-white/40 space-y-2">
                    <AlertCircle className="h-8 w-8 text-white/20 mx-auto" />
                    <p className="font-bold text-white/60">No se encontraron registros de auditoría</p>
                    <p className="text-[11px] max-w-sm mx-auto">Prueba cambiando el filtro de módulo o limpiando los campos de búsqueda actuales.</p>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition text-white">
                    <td className="p-4">
                      <div className="font-semibold">{log.fecha}</div>
                      <div className="text-[10px] text-white/40 mt-0.5">{log.hora}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-white/90">{log.usuario}</div>
                      <div className="text-[9px] text-white/30 truncate font-mono mt-0.5">LOG-ID: {log.id}</div>
                    </td>
                    <td className="p-4">
                      <span className="bg-[#818CF8]/10 border border-[#818CF8]/25 text-[#818CF8] font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wide">
                        {log.modulo}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="text-white/85 text-xs max-w-md break-words">{log.accion}</p>
                    </td>
                    <td className="p-4 text-center font-mono text-[11px] text-indigo-300">
                      {log.ip}
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-1.5 py-0.5 rounded text-[8px] uppercase">
                        ✓ REGISTRADO
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
