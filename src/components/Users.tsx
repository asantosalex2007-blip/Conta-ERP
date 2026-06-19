import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Shield, Plus, Edit2, RotateCcw, AlertTriangle, UserCheck, UserX, Check, X } from 'lucide-react';

interface UsersProps {
  users: User[];
  activeUser: User | null;
  onAddUser: (name: string, lastname: string, email: string, phone: string, role: UserRole) => User;
  onEditUser: (id: string, nombre: string, apellido: string, correo: string, telefono: string, rol: UserRole, estado: 'Activo' | 'Inactivo') => void;
  onResetPassword: (id: string, name: string) => void;
  logAction: (action: string, module: string) => void;
}

export default function Users({ users, activeUser, onAddUser, onEditUser, onResetPassword, logAction }: UsersProps) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Form State
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState<UserRole>('Consulta');
  const [estado, setEstado] = useState<'Activo' | 'Inactivo'>('Activo');

  // Password Reset Notification
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const startCreate = () => {
    setNombre('');
    setApellido('');
    setCorreo('');
    setTelefono('');
    setRol('Consulta');
    setEstado('Activo');
    setIsCreating(true);
    setIsEditing(false);
  };

  const startEdit = (user: User) => {
    setSelectedUser(user);
    setNombre(user.nombre);
    setApellido(user.apellido);
    setCorreo(user.correo);
    setTelefono(user.telefono);
    setRol(user.rol);
    setEstado(user.estado);
    setIsEditing(true);
    setIsCreating(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !apellido || !correo) return;
    onAddUser(nombre, apellido, correo, telefono, rol);
    setIsCreating(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !nombre || !apellido || !correo) return;
    onEditUser(selectedUser.id_usuario, nombre, apellido, correo, telefono, rol, estado);
    setIsEditing(false);
    setSelectedUser(null);
  };

  const handleToggleStatus = (user: User) => {
    const nextStatus = user.estado === 'Activo' ? 'Inactivo' : 'Activo';
    onEditUser(user.id_usuario, user.nombre, user.apellido, user.correo, user.telefono, user.rol, nextStatus);
    logAction(
      `${nextStatus === 'Activo' ? 'Reactivación' : 'Desactivación'} de usuario: ${user.nombre} ${user.apellido}`,
      'Usuarios'
    );
  };

  const triggerReset = (user: User) => {
    onResetPassword(user.id_usuario, `${user.nombre} ${user.apellido}`);
    const tempPass = Math.random().toString(36).slice(-8).toUpperCase();
    setResetMessage(`Contraseña restablecida para ${user.nombre}. Nueva clave temporal: CONTAPRO-${tempPass}`);
    setTimeout(() => setResetMessage(null), 8500);
  };

  // Check current user permission (only Superadministrador or Administrador can manage users)
  const canManage = activeUser?.rol === 'Superadministrador' || activeUser?.rol === 'Administrador' || activeUser?.rol === 'Contador';

  return (
    <div className="space-y-6">
      {resetMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-center justify-between text-xs animate-fade-in relative">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            <p className="font-mono">{resetMessage}</p>
          </div>
          <button onClick={() => setResetMessage(null)} className="text-white/50 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header and Add Trigger */}
      <div className="bg-[#16161D] rounded-2xl border border-white/5 shadow-md p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield className="h-5.5 w-5.5 text-indigo-400" />
              Gestión de Cuentas de Acceso y Permisos
            </h2>
            <p className="text-xs text-white/50 mt-1">
              Administración de firmas fiscales, auditorías del sistema y control de roles del corporativo.
            </p>
          </div>
          {canManage && (
            <button
              onClick={startCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition cursor-pointer shadow-lg shadow-indigo-500/10"
            >
              <Plus className="h-4 w-4" /> Agregar Usuario
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Middle: Users List Table */}
        <div className="lg:col-span-2 bg-[#16161D] rounded-2xl border border-white/5 shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-sm font-bold text-white font-sans">Estructura Corporativa y Auditores</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-white/5 text-white/40 uppercase font-bold tracking-wider">
                  <th className="p-4">Usuario</th>
                  <th className="p-4">Rol</th>
                  <th className="p-4">Contacto</th>
                  <th className="p-4">Estado</th>
                  {canManage && <th className="p-4 text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((usr) => (
                  <tr key={usr.id_usuario} className="hover:bg-white/5 transition text-white">
                    <td className="p-4">
                      <div className="font-semibold text-white">{usr.nombre} {usr.apellido}</div>
                      <div className="text-[10px] text-white/30 font-mono mt-0.5">ID: {usr.id_usuario}</div>
                    </td>
                    <td className="p-4">
                      <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                        {usr.rol}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="text-white/80">{usr.correo}</div>
                      <div className="text-[10px] text-white/40 mt-0.5">{usr.telefono || 'Sin teléfono'}</div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 font-bold px-1.5 py-0.5 rounded text-[9px] uppercase ${
                        usr.estado === 'Activo' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' 
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/25'
                      }`}>
                        {usr.estado === 'Activo' ? 'Activo' : 'Desactivado'}
                      </span>
                    </td>
                    {canManage && (
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => startEdit(usr)}
                            className="p-1 text-white/60 hover:text-white transition bg-white/5 hover:bg-white/10 rounded cursor-pointer"
                            title="Editar Perfil"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => triggerReset(usr)}
                            className="p-1 text-amber-400/80 hover:text-amber-400 transition bg-amber-500/10 hover:bg-amber-500/20 rounded cursor-pointer"
                            title="Restablecer Contraseña"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(usr)}
                            className={`p-1 transition rounded cursor-pointer ${
                              usr.estado === 'Activo'
                                ? 'text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20'
                                : 'text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20'
                            }`}
                            title={usr.estado === 'Activo' ? 'Desactivar Cuenta' : 'Reactivar Cuenta'}
                          >
                            {usr.estado === 'Activo' ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right side: Create/Edit Widget */}
        <div className="bg-[#16161D] rounded-2xl border border-white/5 p-6 shadow-md h-fit">
          {!canManage ? (
            <div className="space-y-3 py-6 text-center">
              <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto" />
              <p className="text-xs font-bold text-white uppercase">Acceso Restringido</p>
              <p className="text-[11px] text-white/50 max-w-xs mx-auto">
                Tu perfil de rol ({activeUser?.rol}) no tiene autorizaciones suficientes para modificar cuentas o permisos corporativos. Contactate con un Superadministrador.
              </p>
            </div>
          ) : isCreating || isEditing ? (
            <div className="space-y-5">
              <h3 className="font-bold text-sm text-white border-b border-white/5 pb-2">
                {isCreating ? 'Registrar Auditor / Usuario' : 'Editar Datos de Cuenta'}
              </h3>
              
              <form onSubmit={isCreating ? handleCreateSubmit : handleEditSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 tracking-wider mb-1">Nombre</label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Manuel"
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 tracking-wider mb-1">Apellido</label>
                  <input
                    type="text"
                    required
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                    placeholder="Ej. Torres"
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 tracking-wider mb-1">Correo Corporativo</label>
                  <input
                    type="email"
                    required
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="m.torres@contapro.pe"
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 tracking-wider mb-1">Contacto Telefónico</label>
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="+51 912 345 678"
                    className="w-full px-3 py-2 bg-[#121217] border border-white/5 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-white/40 tracking-wider mb-1">Rol / Permisos Asignados</label>
                  <select
                    value={rol}
                    onChange={(e) => setRol(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-[#121217] border border-white/15 rounded-lg text-white"
                  >
                    <option value="Superadministrador">Superadministrador (Control Total)</option>
                    <option value="Administrador">Administrador (Gestión Empresarial)</option>
                    <option value="Contador">Contador (Gestión Contable)</option>
                    <option value="Ventas">Ventas (Clientes y Facturas)</option>
                    <option value="Compras">Compras (Proveedores y Compras)</option>
                    <option value="Consulta">Consulta (Solo Lectura)</option>
                  </select>
                </div>

                {isEditing && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-white/40 tracking-wider mb-1">Estado Operativo</label>
                    <select
                      value={estado}
                      onChange={(e) => setEstado(e.target.value as 'Activo' | 'Inactivo')}
                      className="w-full px-3 py-2 bg-[#121217] border border-white/15 rounded-lg text-white"
                    >
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo / Suspendido</option>
                    </select>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 font-bold p-2 rounded-lg text-white transition cursor-pointer"
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      setSelectedUser(null);
                    }}
                    className="bg-white/5 hover:bg-white/10 font-bold p-2 rounded-lg text-white transition cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-3 py-6 text-center text-xs">
              <Shield className="h-8 w-8 text-indigo-400 mx-auto opacity-70" />
              <p className="font-bold text-white uppercase">Control de Roles Activos</p>
              <p className="text-[11px] text-white/50 max-w-xs mx-auto">
                Selecciona la opción de editar en cualquier auditor o haz clic en Agregar Usuario para expandir las capacidades de control.
              </p>
              <div className="border-t border-white/5 pt-4 text-left space-y-2 text-[10px] text-white/40">
                <p>● <strong className="text-white/75">Superadministrador:</strong> Autorización total contable y administrativa.</p>
                <p>● <strong className="text-white/75">Administrador:</strong> Limitado a la creación corporativa y cargas masivas.</p>
                <p>● <strong className="text-white/75">Contador:</strong> Control de balances, amortizaciones y asientos contables.</p>
                <p>● <strong className="text-white/75">Ventas / Compras:</strong> Limitados a sus respectivos registros operativos.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
