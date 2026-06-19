import { 
  User, Company, Supplier, Client, Purchase, Sale, Expense, Loan, 
  LoanInstallment, FixedAsset, BankAccount, BankMovement, LedgerEntry,
  AuditLog, SystemConfig
} from './types';

// Standard charts of accounts (Plan Contable)
export const CUENTAS_CONTABLES = [
  { codigo: '101', nombre: 'Caja Efecivo' },
  { codigo: '104', nombre: 'Banco Cuenta Corriente' },
  { codigo: '121', nombre: 'Cuentas por Cobrar Comerciales' },
  { codigo: '331', nombre: 'Propiedades, Planta y Equipo (Activos Fijos)' },
  { codigo: '391', nombre: 'Depreciación Acumulada' },
  { codigo: '421', nombre: 'Cuentas por Pagar Comerciales' },
  { codigo: '451', nombre: 'Obligaciones Financieras (Préstamos)' },
  { codigo: '501', nombre: 'Capital Social' },
  { codigo: '591', nombre: 'Resultados Acumulados' },
  { codigo: '701', nombre: 'Ingresos por Ventas' },
  { codigo: '601', nombre: 'Compras de Mercaderías' },
  { codigo: '621', nombre: 'Gastos de Salarios / Personal' },
  { codigo: '631', nombre: 'Gastos de Servicios Públicos y Luz' },
  { codigo: '632', nombre: 'Gastos de Internet y Telecom' },
  { codigo: '633', nombre: 'Gastos de Transporte' },
  { codigo: '651', nombre: 'Gastos de Mantenimiento' },
  { codigo: '641', nombre: 'Impuestos y Tasas' },
  { codigo: '659', nombre: 'Otros Gastos de Gestión / Depreciaciones' }
];

export const INITIAL_USER: User = {
  id_usuario: 'u1',
  nombre: 'Alexander',
  apellido: 'Santos',
  correo: 'asantosalex2007@gmail.com',
  telefono: '+51 987 654 321',
  rol: 'Administrador',
  fecha_registro: '2026-01-10',
  estado: 'Activo'
};

export const INITIAL_COMPANY: Company = {
  id: 'c1',
  logo: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=120',
  nombreComercial: 'ContaPro Servicios S.A.C.',
  razonSocial: 'CONTAPRO SERVICIOS SOCIEDAD ANONIMA CERRADA',
  ruc: '20609485731',
  direccion: 'Av. Javier Prado Este 1205, San Isidro',
  ciudad: 'Lima',
  pais: 'Perú',
  telefono: '+51 1 455-6677',
  correo: 'contacto@contapro.pe',
  sitioWeb: 'www.contapro.pe',
  moneda: 'USD',
  anoFiscal: 2026,
  certificados: ['Certificado_Fiscal_Digital_2026.pfx'],
  documentosLegales: ['Estatutos_Constitucion_ContaPro.pdf']
};

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 's1', companyId: 'c1', nombre: 'Distribuidora Global S.A.', ruc: '20504938172', correo: 'ventas@distglobal.com', telefono: '01 544-2211', direccion: 'Jr. Carabaya 455, Lima' },
  { id: 's2', companyId: 'c1', nombre: 'Servicios de Internet del Sur', ruc: '20491827461', correo: 'soporte@internetsur.com', telefono: '01 788-3333', direccion: 'Av. El Sol 124, Cusco' },
  { id: 's3', companyId: 'c1', nombre: 'Inmobiliaria Los Robles', ruc: '20104857213', correo: 'alquileres@robles.pe', telefono: '01 445-9000', direccion: 'Miraflores 921, Lima' }
];

export const INITIAL_CLIENTS: Client[] = [
  { id: 'cl1', companyId: 'c1', nombre: 'Corporación Alfa S.A.C.', documento: '20194827364', correo: 'contacto@alfa.com.pe', telefono: '01 399-4993', direccion: 'Av. Larco 450, Miraflores' },
  { id: 'cl2', companyId: 'c1', nombre: 'Comercializadora Beta EIRL', documento: '20394857123', correo: 'pagos@betaeirl.com', telefono: '054 223541', direccion: 'Calle Mercaderes 123, Arequipa' },
  { id: 'cl3', companyId: 'c1', nombre: 'Tecnologías Innovadoras SAC', documento: '20594837162', correo: 'admin@tecinnovadora.pe', telefono: '01 644-8899', direccion: 'San Isidro Canaval 884, Lima' }
];

export const INITIAL_PURCHASES: Purchase[] = [
  { id: 'p1', companyId: 'c1', supplierId: 's1', facturaNumero: 'F001-000452', fecha: '2026-05-15', concepto: 'Compra de mercadería para stock', subtotal: 3000, impuesto: 540, total: 3540, estado: 'Pagado' },
  { id: 'p2', companyId: 'c1', supplierId: 's2', facturaNumero: 'F003-0941', fecha: '2026-06-01', concepto: 'Servicio de Internet Fibra Óptica', subtotal: 150, impuesto: 27, total: 177, estado: 'Pagado' },
  { id: 'p3', companyId: 'c1', supplierId: 's3', facturaNumero: 'F102-12495', fecha: '2026-06-10', concepto: 'Alquiler de oficinas administrativas', subtotal: 1200, impuesto: 216, total: 1416, estado: 'Pendiente' }
];

export const INITIAL_SALES: Sale[] = [
  { id: 'sa1', companyId: 'c1', clientId: 'cl1', facturaNumero: 'F001-00001', fecha: '2026-05-10', concepto: 'Asesoría y estructuración de sistemas', subtotal: 5000, impuesto: 900, total: 5900, estado: 'Cobrado' },
  { id: 'sa2', companyId: 'c1', clientId: 'cl2', facturaNumero: 'F001-00002', fecha: '2026-05-28', concepto: 'Licenciamiento ERP ContaPro', subtotal: 2500, impuesto: 450, total: 2950, estado: 'Cobrado' },
  { id: 'sa3', companyId: 'c1', clientId: 'cl3', facturaNumero: 'F001-00003', fecha: '2026-06-12', concepto: 'Implementación integral y hosting anual', subtotal: 4000, impuesto: 720, total: 4720, estado: 'Pendiente' }
];

export const INITIAL_EXPENSES: Expense[] = [
  { id: 'e1', companyId: 'c1', fecha: '2026-05-30', categoria: 'Salarios', descripcion: 'Planilla de empleados de mayo', monto: 2200 },
  { id: 'e2', companyId: 'c1', fecha: '2026-06-05', categoria: 'Transporte', descripcion: 'Viáticos de visitas técnicas Lima Norte', monto: 120 },
  { id: 'e3', companyId: 'c1', fecha: '2026-06-08', categoria: 'Servicios públicos', descripcion: 'Pago de luz eléctrica del mes', monto: 85 },
  { id: 'e4', companyId: 'c1', fecha: '2026-06-14', categoria: 'Mantenimiento', descripcion: 'Mantenimiento de aires acondicionados', monto: 150 }
];

export const INITIAL_LOANS: Loan[] = [
  { id: 'l1', companyId: 'c1', banco: 'Banco de Crédito BCP', acreedor: 'BCP Finanzas', monto: 15000, tasaInteres: 9.5, fechaInicio: '2026-02-15', fechaVencimiento: '2026-08-15', mesesPlazo: 6 }
];

export const INITIAL_INSTALLMENTS: LoanInstallment[] = [
  { id: 'li1', loanId: 'l1', numero: 1, fechaVencimiento: '2026-03-15', capital: 2500, interes: 118.75, total: 2618.75, estado: 'Pagado' },
  { id: 'li2', loanId: 'l1', numero: 2, fechaVencimiento: '2026-04-15', capital: 2500, interes: 98.90, total: 2598.90, estado: 'Pagado' },
  { id: 'li3', loanId: 'l1', numero: 3, fechaVencimiento: '2026-05-15', capital: 2500, interes: 79.10, total: 2579.10, estado: 'Pagado' },
  { id: 'li4', loanId: 'l1', numero: 4, fechaVencimiento: '2026-06-15', capital: 2500, interes: 59.35, total: 2559.35, estado: 'Pagado' },
  { id: 'li5', loanId: 'l1', numero: 5, fechaVencimiento: '2026-07-15', capital: 2500, interes: 39.50, total: 2539.50, estado: 'Pendiente' },
  { id: 'li6', loanId: 'l1', numero: 6, fechaVencimiento: '2026-08-15', capital: 2500, interes: 19.75, total: 2519.75, estado: 'Pendiente' }
];

export const INITIAL_ASSETS: FixedAsset[] = [
  { 
    id: 'a1', 
    companyId: 'c1', 
    codigo: 'ACT-00941', 
    nombre: 'Servidor Dell PowerEdge R740', 
    fechaAdquisicion: '2026-01-15', 
    valor: 4800, 
    vidaUtil: 4, 
    mantenimientos: [
      { id: 'm1', fecha: '2026-03-10', descripcion: 'Limpieza de polvo y cambio de pasta térmica', costo: 80 }
    ]
  },
  { 
    id: 'a2', 
    companyId: 'c1', 
    codigo: 'ACT-00942', 
    nombre: 'Escritorios de madera y Sillas ergonómicas', 
    fechaAdquisicion: '2026-02-01', 
    valor: 1800, 
    vidaUtil: 10,
    mantenimientos: []
  }
];

export const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  { id: 'ba1', companyId: 'c1', nombreBanco: 'BCP Cuenta Corriente Negocios', numeroCuenta: '193-49285710-0-59', tipo: 'Corriente', saldoInicial: 25000 },
  { id: 'ba2', companyId: 'c1', nombreBanco: 'Caja Chica Administrativa', numeroCuenta: 'EFEC-INTERNO-01', tipo: 'Ahorros', saldoInicial: 1000 }
];

export const INITIAL_BANK_MOVEMENTS: BankMovement[] = [
  { id: 'bm1', accountId: 'ba1', fecha: '2026-05-10', descripcion: 'COBRO FACTURA F001-00001 ALFA', monto: 5900, tipo: 'Ingreso', conciliado: true },
  { id: 'bm2', accountId: 'ba1', fecha: '2026-05-15', descripcion: 'TRANSFERENCIA PROVEEDOR DIST GLOBAL COMPRA', monto: 3540, tipo: 'Egreso', conciliado: true },
  { id: 'bm3', accountId: 'ba1', fecha: '2026-05-28', descripcion: 'ABONO CLIENTE BETA ERP F001-00002', monto: 2950, tipo: 'Ingreso', conciliado: true },
  { id: 'bm4', accountId: 'ba1', fecha: '2026-05-30', descripcion: 'TRANSFERENCIA PLANILLAS MAYO EMPEADOS', monto: 2200, tipo: 'Egreso', conciliado: true },
  // Unreconciled bank statement records to reconcile in Module 8!
  { id: 'bm5', accountId: 'ba1', fecha: '2026-06-01', descripcion: 'PAGO SERV INTERNET FIBRA F003-0941', monto: 177, tipo: 'Egreso', conciliado: false },
  { id: 'bm6', accountId: 'ba1', fecha: '2026-06-05', descripcion: 'RETIRO EFECTIVO CAJA CHICA VIATICOS', monto: 120, tipo: 'Egreso', conciliado: false },
  { id: 'bm7', accountId: 'ba1', fecha: '2026-06-08', descripcion: 'TRANSFERENCIA LUZ SUR COMPROBANTE', monto: 85, tipo: 'Egreso', conciliado: false }
];

// Seed ledger entries to perfectly balance the accounts initially (Double entry)
export const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = [
  { id: 'le1', companyId: 'c1', fecha: '2026-01-01', glosa: 'Apertura de Capital Social en Bancos', cuentaDebe: '104', cuentaHaber: '501', monto: 25000 },
  { id: 'le2', companyId: 'c1', fecha: '2026-01-15', glosa: 'Adquisición de Activo Fijo Servidor Dell', cuentaDebe: '331', cuentaHaber: '104', monto: 4800 },
  { id: 'le3', companyId: 'c1', fecha: '2026-02-01', glosa: 'Adquisición de Mobiliario de Oficina', cuentaDebe: '331', cuentaHaber: '104', monto: 1800 },
  { id: 'le4', companyId: 'c1', fecha: '2026-02-15', glosa: 'Desembolso Préstamo Bancario BCP', cuentaDebe: '104', cuentaHaber: '451', monto: 15000 },
  { id: 'le5', companyId: 'c1', fecha: '2026-05-10', glosa: 'Registro y cobro de Venta Factura F001-00001', cuentaDebe: '104', cuentaHaber: '701', monto: 5900 },
  { id: 'le6', companyId: 'c1', fecha: '2026-05-15', glosa: 'Registro y pago de Compra Factura F001-000452', cuentaDebe: '601', cuentaHaber: '104', monto: 3540 },
  { id: 'le7', companyId: 'c1', fecha: '2026-05-28', glosa: 'Cobro de Venta ERP Factura F001-00002', cuentaDebe: '104', cuentaHaber: '701', monto: 2950 },
  { id: 'le8', companyId: 'c1', fecha: '2026-05-30', glosa: 'Pago de Planilla Salarios del Mes', cuentaDebe: '621', cuentaHaber: '104', monto: 2200 }
];

export const INITIAL_CONFIG: SystemConfig = {
  nombreSistema: 'ContaPro ERP Premium',
  monedaPredeterminada: 'PEN',
  impuestosPorcentaje: 18,
  formatoFactura: 'F{serie}-{correlativo}',
  numeracionAutomatica: true,
  smtpServer: 'smtp.contapro.pe',
  smtpPort: '587',
  smtpUser: 'alertas@contapro.pe',
  smtpEmailTemplate: 'Estimado {cliente}, le informamos que su factura {documento} con vencimiento {vencimiento} se encuentra pendiente de pago.',
  notificacionesAutomaticas: true
};

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: 'al-1', usuario: 'Alexander Santos', accion: 'Inicio de sesión exitoso', modulo: 'Seguridad', fecha: '2026-06-15', hora: '08:30:12', ip: '190.113.115.12' },
  { id: 'al-2', usuario: 'Alexander Santos', accion: 'Apertura del periodo contable junio 2026', modulo: 'Contabilidad', fecha: '2026-06-15', hora: '08:32:45', ip: '190.113.115.12' },
  { id: 'al-3', usuario: 'Alexander Santos', accion: 'Descarga del reporte Balance General PDF', modulo: 'Reportes', fecha: '2026-06-16', hora: '10:15:00', ip: '190.113.115.12' },
  { id: 'al-4', usuario: 'Alexander Santos', accion: 'Creación de cliente "Corporación Alfa S.A.C."', modulo: 'Clientes', fecha: '2026-06-16', hora: '14:22:18', ip: '190.113.115.12' }
];

// Helper to get and save to LocalStorage
export const getERPData = () => {
  const isBrowser = typeof window !== 'undefined';
  if (!isBrowser) return null;

  const users = localStorage.getItem('erp_users');
  const companies = localStorage.getItem('erp_companies');
  const suppliers = localStorage.getItem('erp_suppliers');
  const clients = localStorage.getItem('erp_clients');
  const purchases = localStorage.getItem('erp_purchases');
  const sales = localStorage.getItem('erp_sales');
  const expenses = localStorage.getItem('erp_expenses');
  const loans = localStorage.getItem('erp_loans');
  const installments = localStorage.getItem('erp_installments');
  const assets = localStorage.getItem('erp_assets');
  const bankAccounts = localStorage.getItem('erp_bank_accounts');
  const bankMovements = localStorage.getItem('erp_bank_movements');
  const ledgerEntries = localStorage.getItem('erp_ledger_entries');
  const activeUser = localStorage.getItem('erp_active_user');
  const activeCompanyId = localStorage.getItem('erp_active_company_id');
  const auditLogs = localStorage.getItem('erp_audit_logs');
  const systemConfig = localStorage.getItem('erp_system_config');

  if (!users) {
    // Seed initial data
    localStorage.setItem('erp_users', JSON.stringify([INITIAL_USER]));
    localStorage.setItem('erp_companies', JSON.stringify([INITIAL_COMPANY]));
    localStorage.setItem('erp_suppliers', JSON.stringify(INITIAL_SUPPLIERS));
    localStorage.setItem('erp_clients', JSON.stringify(INITIAL_CLIENTS));
    localStorage.setItem('erp_purchases', JSON.stringify(INITIAL_PURCHASES));
    localStorage.setItem('erp_sales', JSON.stringify(INITIAL_SALES));
    localStorage.setItem('erp_expenses', JSON.stringify(INITIAL_EXPENSES));
    localStorage.setItem('erp_loans', JSON.stringify(INITIAL_LOANS));
    localStorage.setItem('erp_installments', JSON.stringify(INITIAL_INSTALLMENTS));
    localStorage.setItem('erp_assets', JSON.stringify(INITIAL_ASSETS));
    localStorage.setItem('erp_bank_accounts', JSON.stringify(INITIAL_BANK_ACCOUNTS));
    localStorage.setItem('erp_bank_movements', JSON.stringify(INITIAL_BANK_MOVEMENTS));
    localStorage.setItem('erp_ledger_entries', JSON.stringify(INITIAL_LEDGER_ENTRIES));
    localStorage.setItem('erp_active_user', JSON.stringify(INITIAL_USER));
    localStorage.setItem('erp_active_company_id', INITIAL_COMPANY.id);
    localStorage.setItem('erp_audit_logs', JSON.stringify(INITIAL_AUDIT_LOGS));
    localStorage.setItem('erp_system_config', JSON.stringify(INITIAL_CONFIG));

    return {
      users: [INITIAL_USER],
      companies: [INITIAL_COMPANY],
      suppliers: INITIAL_SUPPLIERS,
      clients: INITIAL_CLIENTS,
      purchases: INITIAL_PURCHASES,
      sales: INITIAL_SALES,
      expenses: INITIAL_EXPENSES,
      loans: INITIAL_LOANS,
      installments: INITIAL_INSTALLMENTS,
      assets: INITIAL_ASSETS,
      bankAccounts: INITIAL_BANK_ACCOUNTS,
      bankMovements: INITIAL_BANK_MOVEMENTS,
      ledgerEntries: INITIAL_LEDGER_ENTRIES,
      activeUser: INITIAL_USER,
      activeCompanyId: INITIAL_COMPANY.id,
      auditLogs: INITIAL_AUDIT_LOGS,
      systemConfig: INITIAL_CONFIG
    };
  }

  // Backwards compatibility for auditLogs and systemConfig if they aren't seeded yet
  if (!auditLogs) localStorage.setItem('erp_audit_logs', JSON.stringify(INITIAL_AUDIT_LOGS));
  if (!systemConfig) localStorage.setItem('erp_system_config', JSON.stringify(INITIAL_CONFIG));

  return {
    users: JSON.parse(users),
    companies: JSON.parse(companies || '[]'),
    suppliers: JSON.parse(suppliers || '[]'),
    clients: JSON.parse(clients || '[]'),
    purchases: JSON.parse(purchases || '[]'),
    sales: JSON.parse(sales || '[]'),
    expenses: JSON.parse(expenses || '[]'),
    loans: JSON.parse(loans || '[]'),
    installments: JSON.parse(installments || '[]'),
    assets: JSON.parse(assets || '[]'),
    bankAccounts: JSON.parse(bankAccounts || '[]'),
    bankMovements: JSON.parse(bankMovements || '[]'),
    ledgerEntries: JSON.parse(ledgerEntries || '[]'),
    activeUser: activeUser ? JSON.parse(activeUser) : null,
    activeCompanyId: activeCompanyId || '',
    auditLogs: auditLogs ? JSON.parse(auditLogs) : INITIAL_AUDIT_LOGS,
    systemConfig: systemConfig ? JSON.parse(systemConfig) : INITIAL_CONFIG
  };
};

export const saveERPData = (key: string, data: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};
