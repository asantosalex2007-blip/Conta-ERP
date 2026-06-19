export type UserRole = 'Superadministrador' | 'Administrador' | 'Contador' | 'Ventas' | 'Compras' | 'Consulta';

export interface AuditLog {
  id: string;
  usuario: string;
  accion: string;
  modulo: string;
  fecha: string;
  hora: string;
  ip: string;
}

export interface SystemConfig {
  nombreSistema: string;
  monedaPredeterminada: string;
  impuestosPorcentaje: number;
  formatoFactura: string;
  numeracionAutomatica: boolean;
  smtpServer: string;
  smtpPort: string;
  smtpUser: string;
  smtpEmailTemplate: string;
  notificacionesAutomaticas: boolean;
}

export interface User {
  id_usuario: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  rol: UserRole;
  fecha_registro: string;
  estado: 'Activo' | 'Inactivo';
}

export interface Company {
  id: string;
  logo: string; // Base64 or placeholder URL
  nombreComercial: string;
  razonSocial: string;
  ruc: string;
  direccion: string;
  ciudad: string;
  pais: string;
  telefono: string;
  correo: string;
  sitioWeb: string;
  moneda: string; // e.g. "USD" | "EUR" | "PEN" | "MXN"
  anoFiscal: number;
  certificados: string[]; // name of certificates uploaded
  documentosLegales: string[]; // name of legal docs uploaded
}

export interface Supplier {
  id: string;
  companyId: string;
  nombre: string;
  ruc: string;
  correo: string;
  telefono: string;
  direccion: string;
}

export interface Client {
  id: string;
  companyId: string;
  nombre: string;
  documento: string;
  correo: string;
  telefono: string;
  direccion: string;
}

export interface Purchase {
  id: string;
  companyId: string;
  supplierId: string;
  facturaNumero: string;
  fecha: string;
  concepto: string;
  subtotal: number;
  impuesto: number;
  total: number;
  estado: 'Pagado' | 'Pendiente' | 'Vencido';
  pdfUrl?: string;
}

export interface Sale {
  id: string;
  companyId: string;
  clientId: string;
  facturaNumero: string;
  fecha: string;
  concepto: string;
  subtotal: number;
  impuesto: number;
  total: number;
  estado: 'Cobrado' | 'Pendiente' | 'Vencido';
  reciboUrl?: string;
}

export type ExpenseCategory = 
  | 'Salarios'
  | 'Transporte'
  | 'Servicios públicos'
  | 'Internet'
  | 'Mantenimiento'
  | 'Impuestos'
  | 'Otros';

export interface Expense {
  id: string;
  companyId: string;
  fecha: string;
  categoria: ExpenseCategory;
  descripcion: string;
  monto: number;
  comprobanteUrl?: string;
}

export interface Loan {
  id: string;
  companyId: string;
  banco: string;
  acreedor: string;
  monto: number;
  tasaInteres: number; // yearly percentage e.g. 12 for 12%
  fechaInicio: string;
  fechaVencimiento: string;
  mesesPlazo: number;
}

export interface LoanInstallment {
  id: string;
  loanId: string;
  numero: number;
  fechaVencimiento: string;
  capital: number;
  interes: number;
  total: number;
  estado: 'Pendiente' | 'Pagado';
}

export interface FixedAsset {
  id: string;
  companyId: string;
  codigo: string;
  nombre: string;
  fechaAdquisicion: string;
  valor: number;
  vidaUtil: number; // in years
  mantenimientos: {
    id: string;
    fecha: string;
    descripcion: string;
    costo: number;
  }[];
}

export interface BankAccount {
  id: string;
  companyId: string;
  nombreBanco: string;
  numeroCuenta: string;
  tipo: 'Corriente' | 'Ahorros';
  saldoInicial: number;
}

export interface BankMovement {
  id: string;
  accountId: string;
  fecha: string;
  descripcion: string;
  monto: number;
  tipo: 'Ingreso' | 'Egreso';
  conciliado: boolean;
}

export interface LedgerEntry {
  id: string;
  companyId: string;
  fecha: string;
  glosa: string; // transaction explanation
  cuentaDebe: string;
  cuentaHaber: string;
  monto: number;
}

// Chart/KPIData structure
export interface MonthlyMetric {
  mes: string;
  ventas: number;
  gastos: number;
  flujo: number;
}
