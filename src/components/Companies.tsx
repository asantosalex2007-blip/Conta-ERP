import React, { useState } from 'react';
import { Company } from '../types';
import { Building2, Plus, Check, FileText, Upload, Globe, Phone, Mail, MapPin, Landmark } from 'lucide-react';

interface CompaniesProps {
  companies: Company[];
  activeCompanyId: string;
  onSelectCompany: (id: string) => void;
  onCreateCompany: (company: Omit<Company, 'id'>) => void;
  onUpdateCompany: (company: Company) => void;
}

export default function Companies({ 
  companies, 
  activeCompanyId, 
  onSelectCompany, 
  onCreateCompany,
  onUpdateCompany
}: CompaniesProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // New company Form State
  const [nombreComercial, setNombreComercial] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [ruc, setRuc] = useState('');
  const [direccion, setDireccion] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [pais, setPais] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [sitioWeb, setSitioWeb] = useState('');
  const [moneda, setMoneda] = useState('USD');
  const [anoFiscal, setAnoFiscal] = useState<number>(2026);
  const [logo, setLogo] = useState('https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&q=80&w=120');

  // Edit company Form State
  const [editNombreComercial, setEditNombreComercial] = useState('');
  const [editRazonSocial, setEditRazonSocial] = useState('');
  const [editRuc, setEditRuc] = useState('');
  const [editDireccion, setEditDireccion] = useState('');
  const [editCiudad, setEditCiudad] = useState('');
  const [editPais, setEditPais] = useState('');
  const [editTelefono, setEditTelefono] = useState('');
  const [editCorreo, setEditCorreo] = useState('');
  const [editSitioWeb, setEditSitioWeb] = useState('');
  const [editMoneda, setEditMoneda] = useState('');
  const [editAnoFiscal, setEditAnoFiscal] = useState<number>(2026);
  const [editLogo, setEditLogo] = useState('');
  
  // Auxiliary upload state
  const [certName, setCertName] = useState('');
  const [docName, setDocName] = useState('');

  const currentCompany = companies.find(c => c.id === activeCompanyId) || companies[0];

  const startEditingCompany = () => {
    if (!currentCompany) return;
    setEditNombreComercial(currentCompany.nombreComercial);
    setEditRazonSocial(currentCompany.razonSocial);
    setEditRuc(currentCompany.ruc);
    setEditDireccion(currentCompany.direccion || '');
    setEditCiudad(currentCompany.ciudad || '');
    setEditPais(currentCompany.pais || '');
    setEditTelefono(currentCompany.telefono || '');
    setEditCorreo(currentCompany.correo || '');
    setEditSitioWeb(currentCompany.sitioWeb || '');
    setEditMoneda(currentCompany.moneda || 'USD');
    setEditAnoFiscal(currentCompany.anoFiscal || 2026);
    setEditLogo(currentCompany.logo || '');
    setIsEditing(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCompany || !editNombreComercial || !editRuc || !editRazonSocial) {
      alert('Razón social, RUC y Nombre Comercial son obligatorios.');
      return;
    }
    onUpdateCompany({
      ...currentCompany,
      nombreComercial: editNombreComercial,
      razonSocial: editRazonSocial,
      ruc: editRuc,
      direccion: editDireccion,
      ciudad: editCiudad,
      pais: editPais,
      telefono: editTelefono,
      correo: editCorreo,
      sitioWeb: editSitioWeb,
      moneda: editMoneda,
      anoFiscal: editAnoFiscal,
      logo: editLogo
    });
    setIsEditing(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreComercial || !ruc || !razonSocial) {
      alert('Razón social, RUC y Nombre Comercial son obligatorios.');
      return;
    }

    onCreateCompany({
      nombreComercial,
      razonSocial,
      ruc,
      direccion,
      ciudad,
      pais,
      telefono,
      correo,
      sitioWeb,
      moneda,
      anoFiscal,
      logo,
      certificados: certName ? [certName] : ['Certificado_Digital_Default.pfx'],
      documentosLegales: docName ? [docName] : ['Constitucion_Empresa_Reg.pdf']
    });

    // Reset fields
    setNombreComercial('');
    setRazonSocial('');
    setRuc('');
    setDireccion('');
    setCiudad('');
    setPais('');
    setTelefono('');
    setCorreo('');
    setSitioWeb('');
    setCertName('');
    setDocName('');
    setIsCreating(false);
  };

  // Switch image source mock
  const handleLogoUploadSim = () => {
    const logos = [
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=120',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=120',
      'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&q=80&w=120',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=120'
    ];
    const picked = logos[Math.floor(Math.random() * logos.length)];
    setLogo(picked);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Companies Grid & Header */}
      <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 className="h-5.5 w-5.5 text-indigo-400" />
              Gestión de Empresas Multicorporativas
            </h2>
            <p className="text-xs text-white/50 mt-1">
              Selecciona o crea empresas para estructurar y segmentar tu contabilidad.
            </p>
          </div>
          {!isCreating && (
            <button
              onClick={() => setIsCreating(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition cursor-pointer shadow-lg shadow-indigo-500/10"
            >
              <Plus className="h-4 w-4" /> Agregar Empresa
            </button>
          )}
        </div>

        {/* List of Companies */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((c) => {
            const isActive = c.id === activeCompanyId;
            return (
              <div 
                key={c.id}
                onClick={() => onSelectCompany(c.id)}
                className={`p-4 rounded-xl border transition cursor-pointer relative flex gap-4 ${
                  isActive 
                    ? 'border-indigo-500 bg-indigo-500/10 shadow-lg ring-1 ring-indigo-500' 
                    : 'border-white/5 bg-[#121217] hover:border-white/10 hover:bg-[#15151C]'
                }`}
              >
                <img 
                  src={c.logo} 
                  alt={c.nombreComercial} 
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-lg object-cover bg-white shrink-0 border border-white/10"
                />
                <div className="min-w-0">
                  <h3 className="font-semibold text-white truncate text-sm">
                    {c.nombreComercial}
                  </h3>
                  <p className="text-xs text-white/50 truncate mt-0.5">{c.razonSocial}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] font-mono bg-white/5 font-semibold text-white/70 px-1.5 py-0.5 rounded">
                      RUC {c.ruc}
                    </span>
                    <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded uppercase">
                      {c.moneda}
                    </span>
                  </div>
                </div>

                {isActive && (
                  <span className="absolute top-3 right-3 bg-indigo-600 text-white p-0.5 rounded-full ring-4 ring-indigo-500/20 shadow-md">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* New Company Creator Form */}
      {isCreating && (
        <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-5">
            <h3 className="font-bold text-white text-base">
              Registrar Nueva Corporación
            </h3>
            <button 
              onClick={() => setIsCreating(false)}
              className="text-xs font-bold text-white/50 hover:text-white transition"
            >
              Cancelar
            </button>
          </div>

          <form onSubmit={handleCreateSubmit} className="space-y-6">
            <div className="flex items-center gap-4 flex-wrap bg-[#121217] p-4 rounded-xl border border-white/5">
              <div className="shrink-0 relative">
                <img 
                  src={logo} 
                  alt="Previa-corp" 
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover border border-white/10 bg-white"
                />
                <button
                  type="button"
                  onClick={handleLogoUploadSim}
                  className="absolute -bottom-1 -right-1 bg-indigo-600 hover:bg-indigo-500 text-white p-1.5 rounded-full shadow border border-[#16161D] cursor-pointer"
                  title="Cambiar logo"
                >
                  <Upload className="h-3 w-3" />
                </button>
              </div>

              <div>
                <p className="text-xs font-bold text-white">Logo de la Empresa</p>
                <p className="text-[11px] text-white/50">
                  Haz clic en el botón flotante para simular una carga de logo corporativo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-white/40 tracking-wider">
                  Nombre Comercial
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ContaPro Soluciones"
                  value={nombreComercial}
                  onChange={(e) => setNombreComercial(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-white/5 rounded-lg text-xs bg-[#121217] text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Razón Social
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CONTAPRO SOLUCIONES S.A.C."
                  value={razonSocial}
                  onChange={(e) => setRazonSocial(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Número de Identificación Fiscal / RUC
                </label>
                <input
                  type="text"
                  required
                  placeholder="11 dígitos"
                  maxLength={11}
                  value={ruc}
                  onChange={(e) => setRuc(e.target.value.replace(/[^0-9]/g, ''))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Dirección Fiscal
                </label>
                <input
                  type="text"
                  placeholder="Av. Paseo de la República 458"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Ciudad
                </label>
                <input
                  type="text"
                  placeholder="Lima"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  País
                </label>
                <input
                  type="text"
                  placeholder="Perú"
                  value={pais}
                  onChange={(e) => setPais(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Teléfono Comercial
                </label>
                <input
                  type="text"
                  placeholder="+51 1 340-9090"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Correo Organizacional
                </label>
                <input
                  type="email"
                  placeholder="facturacion@empresa.com"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Sitio Web
                </label>
                <input
                  type="text"
                  placeholder="www.empresa.com"
                  value={sitioWeb}
                  onChange={(e) => setSitioWeb(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Móneda Contable
                </label>
                <select
                  value={moneda}
                  onChange={(e) => setMoneda(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="USD">Soles (PEN S/.)</option>
                  <option value="USD">Dólares Americanos (USD $)</option>
                  <option value="EUR">Euros (EUR €)</option>
                  <option value="MXN">Pesos Mexicanos (MXN $)</option>
                  <option value="CLP">Pesos Chilenos (CLP $)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  Año Fiscal Inicial
                </label>
                <input
                  type="number"
                  value={anoFiscal}
                  onChange={(e) => setAnoFiscal(Number(e.target.value))}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                />
              </div>
            </div>

            {/* Simulated file attachments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-5">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider mb-1">
                  Certificado Fiscal Digital (.pfx / .cer)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Certificado_Sunat_Firma.pfx"
                    value={certName}
                    onChange={(e) => setCertName(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                  <div className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold shrink-0 flex items-center justify-center cursor-pointer">
                    <Upload className="h-4 w-4 mr-1" /> Adjuntar File
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 tracking-wider mb-1">
                  Documento Legal o de Constitución (.pdf)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Escritura_Constitucion_RRPP.pdf"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                  <div className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold shrink-0 flex items-center justify-center cursor-pointer">
                    <Upload className="h-4 w-4 mr-1" /> Adjuntar File
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow transition cursor-pointer"
            >
              Confirmar y Crear Empresa Contable
            </button>
          </form>
        </div>
      )}

      {/* Current Company Details Card */}
      {currentCompany && (
        <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
            <h3 className="text-base font-bold text-white">
              {isEditing ? `Modificar Datos: ${currentCompany.nombreComercial}` : 'Información de la Entidad Activa'}
            </h3>
            {!isEditing ? (
              <button
                onClick={startEditingCompany}
                className="px-3 py-1 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition cursor-pointer"
              >
                Editar Parámetros
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(false)}
                className="text-xs text-white/50 hover:text-white transition"
              >
                Cancelar
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs text-white">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Nombre Comercial</label>
                  <input
                    type="text"
                    required
                    value={editNombreComercial}
                    onChange={(e) => setEditNombreComercial(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Razón Social</label>
                  <input
                    type="text"
                    required
                    value={editRazonSocial}
                    onChange={(e) => setEditRazonSocial(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">RUC</label>
                  <input
                    type="text"
                    required
                    maxLength={11}
                    value={editRuc}
                    onChange={(e) => setEditRuc(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Dirección Fiscal</label>
                  <input
                    type="text"
                    value={editDireccion}
                    onChange={(e) => setEditDireccion(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Ciudad</label>
                  <input
                    type="text"
                    value={editCiudad}
                    onChange={(e) => setEditCiudad(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">País</label>
                  <input
                    type="text"
                    value={editPais}
                    onChange={(e) => setEditPais(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Teléfono</label>
                  <input
                    type="text"
                    value={editTelefono}
                    onChange={(e) => setEditTelefono(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Correo</label>
                  <input
                    type="email"
                    value={editCorreo}
                    onChange={(e) => setEditCorreo(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Sitio Web</label>
                  <input
                    type="text"
                    value={editSitioWeb}
                    onChange={(e) => setEditSitioWeb(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Logo URL (Simulado)</label>
                  <input
                    type="text"
                    value={editLogo}
                    onChange={(e) => setEditLogo(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Año Fiscal</label>
                  <input
                    type="number"
                    value={editAnoFiscal}
                    onChange={(e) => setEditAnoFiscal(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 mb-1">Moneda Contable</label>
                  <select
                    value={editMoneda}
                    onChange={(e) => setEditMoneda(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white font-mono"
                  >
                    <option value="PEN">PEN (Sol Peruano)</option>
                    <option value="USD">USD (Dólar Estadounidense)</option>
                    <option value="MXN">MXN (Peso Mexicano)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 font-bold px-4 py-2 rounded-lg text-white transition cursor-pointer"
                >
                  Guardar Cambios Empresa
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="bg-white/5 hover:bg-white/10 font-bold px-4 py-2 rounded-lg text-white transition cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div className="flex items-start gap-2 text-white/75">
                  <Landmark className="h-4.5 w-4.5 text-white/30 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-wide">Razón Social</p>
                    <p className="text-sm font-semibold text-white">{currentCompany.razonSocial}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-white/75">
                  <Building2 className="h-4.5 w-4.5 text-white/30 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-wide">RUC / Cod. Tributario</p>
                    <p className="text-sm font-semibold text-white">{currentCompany.ruc}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-white/75">
                  <MapPin className="h-4.5 w-4.5 text-white/30 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-wide">Domicilio Fiscal</p>
                    <p className="text-sm font-semibold text-white">
                      {currentCompany.direccion}, {currentCompany.ciudad}, {currentCompany.pais}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2 text-white/75">
                  <Phone className="h-4.5 w-4.5 text-white/30 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-wide">Central Telefónica</p>
                    <p className="text-sm font-semibold text-white">{currentCompany.telefono || 'Sin registrar'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-white/75">
                  <Mail className="h-4.5 w-4.5 text-white/30 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-wide">Correo Electrónico</p>
                    <p className="text-sm font-semibold text-white">{currentCompany.correo || 'Sin registrar'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-white/75">
                  <Globe className="h-4.5 w-4.5 text-white/30 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-wide">Sitio Web Corporativo</p>
                    <p className="text-sm font-semibold text-indigo-400 hover:underline">
                      {currentCompany.sitioWeb ? `https://${currentCompany.sitioWeb}` : 'Sin registrar'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Visual File Vault */}
              <div className="bg-[#121217] p-4 rounded-xl border border-white/5">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-3">
                  Archivos y Poderes Fiscales
                </p>
                
                <div className="space-y-2">
                  {currentCompany.certificados.map((cert, index) => (
                    <div key={index} className="flex items-center justify-between text-xs bg-[#16161D] p-2 border border-white/5 rounded-lg">
                      <span className="font-mono text-white/70 flex items-center gap-1 truncate">
                        <FileText className="h-3.5 w-3.5 text-indigo-400" />
                        {cert}
                      </span>
                      <span className="text-[9px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap shrink-0">
                        Activo / Firma
                      </span>
                    </div>
                  ))}

                  {currentCompany.documentosLegales.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between text-xs bg-[#16161D] p-2 border border-white/5 rounded-lg">
                      <span className="font-mono text-white/70 flex items-center gap-1 truncate font-medium">
                        <FileText className="h-3.5 w-3.5 text-rose-400" />
                        {doc}
                      </span>
                      <span className="text-[9px] uppercase font-bold text-white/40 bg-white/5 px-1 py-0.5 rounded border border-white/10 whitespace-nowrap shrink-0">
                        Cargado
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
