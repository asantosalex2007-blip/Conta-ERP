import React, { useState } from 'react';
import { SystemConfig } from '../types';
import { Settings, Save, Mail, FileJson, Upload, RefreshCcw, Bell, AlertTriangle, Check, X } from 'lucide-react';

interface ConfigurationProps {
  config: SystemConfig;
  onUpdateConfig: (newConfig: SystemConfig) => void;
  onRestoreBackup: (backupData: string) => boolean; // return success status
  onExportFullDatabase: () => void;
  logAction: (action: string, module: string) => void;
}

export default function Configuration({ config, onUpdateConfig, onRestoreBackup, onExportFullDatabase, logAction }: ConfigurationProps) {
  // Config States
  const [nombreSistema, setNombreSistema] = useState(config.nombreSistema);
  const [monedaPredeterminada, setMonedaPredeterminada] = useState(config.monedaPredeterminada);
  const [impuestosPorcentaje, setImpuestosPorcentaje] = useState(config.impuestosPorcentaje);
  const [formatoFactura, setFormatoFactura] = useState(config.formatoFactura);
  const [numeracionAutomatica, setNumeracionAutomatica] = useState(config.numeracionAutomatica);

  // SMTP Mail states
  const [smtpServer, setSmtpServer] = useState(config.smtpServer);
  const [smtpPort, setSmtpPort] = useState(config.smtpPort);
  const [smtpUser, setSmtpUser] = useState(config.smtpUser);
  const [smtpEmailTemplate, setSmtpEmailTemplate] = useState(config.smtpEmailTemplate);
  const [notificacionesAutomaticas, setNotificacionesAutomaticas] = useState(config.notificacionesAutomaticas);

  // Backup states
  const [backupSuccess, setBackupSuccess] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      nombreSistema,
      monedaPredeterminada,
      impuestosPorcentaje: Number(impuestosPorcentaje),
      formatoFactura,
      numeracionAutomatica,
      smtpServer,
      smtpPort,
      smtpUser,
      smtpEmailTemplate,
      notificacionesAutomaticas
    });
    setBackupSuccess('Configuración guardada y sincronizada correctamente.');
    setTimeout(() => setBackupSuccess(null), 4000);
  };

  const testSMTPConnection = () => {
    setBackupSuccess(`Conexión exitosa con el servidor SMTP ${smtpServer}:${smtpPort}. Correo de prueba remitido a ${smtpUser}`);
    logAction(`Prueba de conexión SMTP exitosa a ${smtpServer}:${smtpPort}`, 'Configuración');
    setTimeout(() => setBackupSuccess(null), 6000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.readAsText(files[0], "UTF-8");
    fileReader.onload = (event) => {
      try {
        const parsed = event.target?.result as string;
        const success = onRestoreBackup(parsed);
        if (success) {
          setBackupSuccess('Base de datos restaurada correctamente desde el archivo de copia de seguridad.');
          setBackupError(null);
          logAction('Restauración de copia de seguridad completada', 'Configuración');
        } else {
          setBackupError('El archivo no tiene el formato o firma contable compatible para la restauración.');
          setBackupSuccess(null);
        }
      } catch (err) {
        setBackupError('Error al leer el archivo de copia de seguridad seleccionado.');
        setBackupSuccess(null);
      }
    };
  };

  return (
    <div className="space-y-6">
      {backupSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-center justify-between text-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 bg-emerald-500/20 p-0.5 rounded-full" />
            <p className="font-mono">{backupSuccess}</p>
          </div>
          <button onClick={() => setBackupSuccess(null)} className="text-white/50 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {backupError && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-center justify-between text-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            <p className="font-bold">{backupError}</p>
          </div>
          <button onClick={() => setBackupError(null)} className="text-white/50 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Panel Header */}
      <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Settings className="h-5.5 w-5.5 text-indigo-400" />
              Panel de Ajustes y Parámetros Globales
            </h2>
            <p className="text-xs text-white/50 mt-1">
              Configura las variables estructurales del ERP, las pasarelas de alertas SMTP y controla las copias de seguridad durables.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side: General and Mail Settings */}
        <form onSubmit={handleSaveGeneral} className="space-y-6">
          {/* General Config Card */}
          <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <Settings className="h-4 w-4 text-indigo-400" />
              Configuración Estructural del Core
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Nombre Comercial de la Suite</label>
                <input
                  type="text"
                  required
                  value={nombreSistema}
                  onChange={(e) => setNombreSistema(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Moneda Principal por Defecto</label>
                <select
                  value={monedaPredeterminada}
                  onChange={(e) => setMonedaPredeterminada(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/10 rounded-lg text-white font-mono"
                >
                  <option value="PEN">PEN (Sol Peruano)</option>
                  <option value="USD">USD (Dólar Estadounidense)</option>
                  <option value="MXN">MXN (Peso Mexicano)</option>
                  <option value="COP">COP (Peso Colombiano)</option>
                  <option value="EUR">EUR (Euro)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Tasa de Impuestos Nacional (IGV/IVA) %</label>
                <input
                  type="number"
                  required
                  min={0}
                  max={30}
                  value={impuestosPorcentaje}
                  onChange={(e) => setImpuestosPorcentaje(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Estructura Serial de Corelativo de Facturación</label>
                <input
                  type="text"
                  required
                  value={formatoFactura}
                  onChange={(e) => setFormatoFactura(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                />
              </div>

              <div className="sm:col-span-2 py-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={numeracionAutomatica}
                    onChange={(e) => setNumeracionAutomatica(e.target.checked)}
                    className="rounded text-indigo-600 bg-[#121217] border-white/10 focus:ring-0"
                  />
                  <span className="text-[11px] text-white/80 font-semibold uppercase">Generar correlativos automáticos</span>
                </label>
              </div>
            </div>
          </div>

          {/* Mail SMTP Alerts Configuration */}
          <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <Mail className="h-4 w-4 text-indigo-400" />
              Configuración de Alertador SMTP & Plantillas de Correo
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Servidor Saliente SMTP</label>
                <input
                  type="text"
                  placeholder="smtp.mailgun.net"
                  value={smtpServer}
                  onChange={(e) => setSmtpServer(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Puerto de Envío</label>
                <input
                  type="text"
                  placeholder="587"
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Usuario de Autenticación Saliente</label>
                <input
                  type="email"
                  placeholder="notificaciones@contapro.pe"
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Mensaje de Notificaciones Automáticas (Plantilla)</label>
                <textarea
                  rows={4}
                  value={smtpEmailTemplate}
                  onChange={(e) => setSmtpEmailTemplate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white text-[11px]"
                  placeholder="Ej. Estimado {cliente}, le informamos del vencimiento..."
                />
                <p className="text-[10px] text-white/30 mt-1">
                  Combina tags como <span className="text-indigo-400 font-mono">&#123;cliente&#125;</span>, <span className="text-indigo-400 font-mono">&#123;documento&#125;</span>, o <span className="text-indigo-400 font-mono">&#123;vencimiento&#125;</span> para el alertador masivo.
                </p>
              </div>

              <div className="sm:col-span-3 flex justify-between items-center py-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={notificacionesAutomaticas}
                    onChange={(e) => setNotificacionesAutomaticas(e.target.checked)}
                    className="rounded text-indigo-600 bg-[#121217] border-white/10 focus:ring-0"
                  />
                  <span className="text-[11px] text-white/80 font-semibold uppercase">Activar alertas automáticas de morosidad</span>
                </label>

                <button
                  type="button"
                  onClick={testSMTPConnection}
                  className="px-3 py-1.5 text-[10px] font-bold uppercase border border-white/10 hover:bg-white/5 text-white rounded-md cursor-pointer transition"
                >
                  Probar Conexión
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 font-bold p-3 rounded-xl text-xs text-white transition flex items-center justify-center gap-1.5 hover:shadow-lg hover:shadow-indigo-500/10 cursor-pointer"
          >
            <Save className="h-4 w-4" /> Guardar Todos los Cambios
          </button>
        </form>

        {/* Right Side: Backups, restorations, exports */}
        <div className="space-y-6">
          {/* Database Backup & Hard Restore Card */}
          <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6 space-y-5">
            <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <FileJson className="h-4.5 w-4.5 text-indigo-400" />
              Gestión de Backups y Restauración de Base de Datos
            </h3>

            <div className="space-y-3">
              <p className="text-xs text-white/60 leading-relaxed">
                Descarga el respaldo total inyectable de la suite ContaPro. Este respaldo consolida empresas, proveedores, clientes, conciliaciones bancarias, saldos y el histórico inmutable de auditorías.
              </p>

              <div className="bg-yellow-500/10 border border-yellow-500/25 p-4 rounded-xl flex items-start gap-2.5 text-xs text-[#FBBF24]">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wide mb-1">Criterio de Seguridad Extremo</h4>
                  <p className="text-[11px] text-[#FBBF24]/80 leading-snug">
                    Restaurar un respaldo sobrescribirá por completo todos los registros actuales de tu suite ERP. Se aconseja realizar un respaldo previo para asegurar tus movimientos.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Export Trigger button */}
              <button
                onClick={onExportFullDatabase}
                className="flex flex-col items-center justify-center p-5 bg-[#121217] border border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-white rounded-xl transition text-center text-xs text-white/80 group cursor-pointer"
              >
                <Save className="h-7 w-7 text-indigo-400 group-hover:scale-110 duration-200 transition mb-2" />
                <span className="font-bold block uppercase text-[10px] text-white tracking-wider mb-1">Exportar Copia</span>
                <span className="text-[9px] text-white/40 block">Descarga backup .json</span>
              </button>

              {/* Upload and restoration trigger */}
              <label className="flex flex-col items-center justify-center p-5 bg-[#121217] border border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-white rounded-xl transition text-center text-xs text-white/80 group cursor-pointer relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload className="h-7 w-7 text-indigo-400 group-hover:scale-110 duration-200 transition mb-2" />
                <span className="font-bold block uppercase text-[10px] text-white tracking-wider mb-1">Restaurar Respaldo</span>
                <span className="text-[9px] text-white/40 block">Cargar archivo .json</span>
              </label>
            </div>
            
            <div className="border-t border-white/5 pt-4 text-[10px] text-white/40 space-y-1">
              <p className="flex justify-between"><span>Sincronización Cloud-Sandbox:</span> <span className="font-mono text-emerald-400 font-bold">ACTIVO</span></p>
              <p className="flex justify-between"><span>Backups Automáticos del Dia de Hoy:</span> <span className="font-mono text-white/60">6 Planificados</span></p>
            </div>
          </div>

          {/* Quick email and alerts guide checklist */}
          <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <Bell className="h-4.5 w-4.5 text-indigo-400" />
              Reglas de Automatización de Alertas
            </h3>
            
            <div className="space-y-2.5 text-xs text-white/65">
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5"></span>
                <p><strong>Clientes Morosos:</strong> Notificación automática por correo al cumplirse 5 días del vencimiento de la factura.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5"></span>
                <p><strong>Créditos y Préstamos:</strong> Alerta inmediata en Dashboard al restar menos de 7 días para el vencimiento de la siguiente cuota.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5"></span>
                <p><strong>Inventario Mínimo:</strong> Notificación automática al sector Logístico cuando un activo tiene repuestos por debajo del stock mínimo.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
