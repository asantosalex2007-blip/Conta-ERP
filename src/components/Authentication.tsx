import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Shield, Mail, Key, Phone, User as UserIcon, CheckCircle2, RefreshCw, AlertTriangle } from 'lucide-react';

interface AuthenticationProps {
  onLoginSuccess: (user: User) => void;
  users: User[];
  onRegisterUser: (name: string, lastname: string, email: string, phone: string, role: UserRole) => User;
}

export default function Authentication({ onLoginSuccess, users, onRegisterUser }: AuthenticationProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'recovery' | 'otp'>('login');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [role, setRole] = useState<UserRole>('Administrador');
  
  // OTP States
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [userOtp, setUserOtp] = useState('');
  const [otpTargetUser, setOtpTargetUser] = useState<User | null>(null);
  
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const generateAndSendOtp = (user: User) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpTargetUser(user);
    setMode('otp');
    setError('');
    setMessage(`Código de verificación enviado al correo ${user.correo}`);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Por favor ingrese su correo electrónico.');
      return;
    }
    // Find matching user (simulate email password check)
    const matched = users.find(u => u.correo.toLowerCase() === email.toLowerCase());
    if (matched) {
      if (matched.estado === 'Inactivo') {
        setError('Esta cuenta está inactiva. Contacte al administrador.');
        return;
      }
      generateAndSendOtp(matched);
    } else {
      // Allow automatic creation if demo user is typed or create user dynamically to be helpful
      setError('Correo no encontrado. ¿Deseas registrarte primero?');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !apellido || !email || !telefono) {
      setError('Todos los campos son requeridos para el registro.');
      return;
    }
    const emailExists = users.some(u => u.correo.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      setError('El correo electrónico ya se encuentra registrado.');
      return;
    }

    const newUser = onRegisterUser(nombre, apellido, email, telefono, role);
    generateAndSendOtp(newUser);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (userOtp === generatedOtp && otpTargetUser) {
      onLoginSuccess(otpTargetUser);
    } else {
      setError('Código OTP incorrecto. Por favor, intente de nuevo.');
    }
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Por favor ingrese su correo electrónico.');
      return;
    }
    const matched = users.find(u => u.correo.toLowerCase() === email.toLowerCase());
    if (matched) {
      setMessage(`Se ha enviado un enlace de reinicio a su dirección de correo.`);
      setError('');
    } else {
      setError('No encontramos ninguna cuenta asociada a este correo.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="absolute top-4 left-4 right-4 max-w-md mx-auto z-10">
        {generatedOtp && mode === 'otp' && (
          <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded shadow-md animate-bounce">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <Mail className="h-5 w-5 text-blue-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs font-bold text-blue-800 uppercase tracking-wide">
                  ContaPro Correo Simulado (OTP Bypass)
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  Tu código OTP de verificación es:{' '}
                  <span className="font-mono font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded text-base">
                    {generatedOtp}
                  </span>
                </p>
                <p className="text-xs text-blue-500 mt-1">
                  Ingresa este código de 6 dígitos en el casillero de autenticación.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center gap-2">
          <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-lg ring-4 ring-slate-100">
            <Shield className="h-6 w-6 text-emerald-400" />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 font-sans">
            ContaPro<span className="text-emerald-500 font-bold">ERP</span>
          </span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          {mode === 'login' && 'Iniciar Sesión'}
          {mode === 'register' && 'Crear una Cuenta'}
          {mode === 'recovery' && 'Recuperar Contraseña'}
          {mode === 'otp' && 'Verificación de Identidad'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          {mode === 'login' && (
            <span>
              ¿No tienes cuenta?{' '}
              <button onClick={() => { setMode('register'); setError(''); setMessage(''); }} className="font-semibold text-emerald-600 hover:text-emerald-500 underline transition">
                Regístrate ahora
              </button>
            </span>
          )}
          {mode === 'register' && (
            <span>
              ¿Ya tienes cuenta?{' '}
              <button onClick={() => { setMode('login'); setError(''); setMessage(''); }} className="font-semibold text-emerald-600 hover:text-emerald-500 underline transition">
                Inicia sesión
              </button>
            </span>
          )}
          {mode === 'recovery' && (
            <button onClick={() => { setMode('login'); setError(''); setMessage(''); }} className="font-semibold text-slate-600 hover:text-slate-500 underline transition">
              Volver al inicio de sesión
            </button>
          )}
          {mode === 'otp' && (
            <span>
              ¿No recibiste el código?{' '}
              <button onClick={() => generatedOtp && otpTargetUser && generateAndSendOtp(otpTargetUser)} className="font-semibold text-emerald-600 hover:text-emerald-500 inline-flex items-center gap-1">
                <RefreshCw className="h-3 w-3" /> Reenviar OTP
              </button>
            </span>
          )}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl rounded-2xl border border-slate-100 sm:px-10">
          
          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-3 rounded text-sm text-red-700 flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="mb-4 bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded text-sm text-emerald-700 flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-6" id="form-login">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
                  Correo Electrónico
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Prueba rápida: escribe <span className="font-semibold text-slate-600">asantosalex2007@gmail.com</span>
                </p>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <label htmlFor="login-pass" className="block text-sm font-medium text-slate-700">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => { setMode('recovery'); setError(''); setMessage(''); }}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-500"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="login-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-login"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors cursor-pointer"
              >
                Enviar Código de Acceso (OTP)
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4" id="form-register">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
                    Nombre
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                    placeholder="Alexander"
                  />
                </div>
                <div>
                  <label htmlFor="reg-lastname" className="block text-sm font-medium text-slate-700">
                    Apellido
                  </label>
                  <input
                    id="reg-lastname"
                    type="text"
                    required
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                    placeholder="Santos"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
                  Correo Electrónico
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  placeholder="alexander@empresa.com"
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700">
                  Teléfono de Contacto
                </label>
                <input
                  id="reg-phone"
                  type="text"
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  placeholder="+51 987 654 321"
                />
              </div>

              <div>
                <label htmlFor="reg-role" className="block text-sm font-medium text-slate-700">
                  Rol del Sistema Comercial
                </label>
                <select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm bg-white"
                >
                  <option value="Administrador">Administrador (Control Total)</option>
                  <option value="Contador">Contador (Libros e Informes)</option>
                  <option value="Gerente">Gerente (Reportes y Caja)</option>
                  <option value="Usuario Operativo">Usuario Operativo (Solo Ventas/Compras)</option>
                </select>
                <p className="mt-1 text-xs text-slate-400">
                  Los roles habilitan/deshabilitan opciones del sistema.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  id="btn-register"
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors cursor-pointer"
                >
                  Registrarse y Recibir OTP
                </button>
              </div>
            </form>
          )}

          {mode === 'otp' && (
            <form onSubmit={handleOtpVerify} className="space-y-6" id="form-otp">
              <div>
                <label htmlFor="otp-code" className="block text-sm font-medium text-slate-700 text-center mb-1">
                  Ingresa tu Código de 6 Dígitos
                </label>
                <p className="text-xs text-slate-500 text-center mb-4">
                  Se envió código a <strong>{otpTargetUser?.correo}</strong>
                </p>
                <div className="flex justify-center">
                  <input
                    id="otp-code"
                    type="text"
                    maxLength={6}
                    required
                    value={userOtp}
                    onChange={(e) => setUserOtp(e.target.value)}
                    className="block w-48 text-center text-3xl font-extrabold tracking-[1em] pl-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                    placeholder="------"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setGeneratedOtp(''); }}
                  className="w-1/2 text-center py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="btn-verify"
                  className="w-1/2 flex justify-center py-2 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors cursor-pointer"
                >
                  Verificar Código
                </button>
              </div>
            </form>
          )}

          {mode === 'recovery' && (
            <form onSubmit={handleRecoverySubmit} className="space-y-6" id="form-recovery">
              <div>
                <label htmlFor="rec-email" className="block text-sm font-medium text-slate-700">
                  Correo Electrónico de Recuperación
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="rec-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-recover"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors cursor-pointer"
              >
                Enviar Enlace de Recuperación
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
