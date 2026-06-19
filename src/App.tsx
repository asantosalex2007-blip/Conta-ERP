import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, Company, Supplier, Client, Purchase, Sale, Expense, Loan, 
  LoanInstallment, FixedAsset, BankAccount, BankMovement, LedgerEntry, UserRole,
  AuditLog, SystemConfig
} from './types';
import { getERPData, saveERPData } from './dataSeed';

// Modules import
import Authentication from './components/Authentication';
import Companies from './components/Companies';
import PurchasesSuppliers from './components/PurchasesSuppliers';
import SalesClients from './components/SalesClients';
import Expenses from './components/Expenses';
import Loans from './components/Loans';
import Assets from './components/Assets';
import Banking from './components/Banking';
import FinancialReports from './components/FinancialReports';
import Dashboard from './components/Dashboard';
import Users from './components/Users';
import SystemLog from './components/SystemLog';
import Configuration from './components/Configuration';

import { 
  Landmark, Building2, Briefcase, Receipt, Tag, Coins, 
  Cpu, Wallet, FileText, BarChart3, LogOut, User as UserIcon, Menu, X, RefreshCw,
  Shield, Activity, Settings
} from 'lucide-react';

export default function App() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global States
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [installments, setInstallments] = useState<LoanInstallment[]>([]);
  const [assets, setAssets] = useState<FixedAsset[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [bankMovements, setBankMovements] = useState<BankMovement[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [systemConfig, setSystemConfig] = useState<SystemConfig | null>(null);

  // Tab routing
  const [activeModule, setActiveModule] = useState<'dashboard' | 'companies' | 'sales' | 'purchases' | 'expenses' | 'loans' | 'assets' | 'banking' | 'reports' | 'users' | 'audit' | 'settings'>('dashboard');

  // Load from database/localStorage initially
  useEffect(() => {
    const data = getERPData();
    if (data) {
      setUsers(data.users);
      setCompanies(data.companies);
      setSuppliers(data.suppliers);
      setClients(data.clients);
      setPurchases(data.purchases);
      setSales(data.sales);
      setExpenses(data.expenses);
      setLoans(data.loans);
      setInstallments(data.installments);
      setAssets(data.assets);
      setBankAccounts(data.bankAccounts);
      setBankMovements(data.bankMovements);
      setLedgerEntries(data.ledgerEntries);
      setActiveUser(data.activeUser);
      setActiveCompanyId(data.activeCompanyId);
      setAuditLogs(data.auditLogs || []);
      setSystemConfig(data.systemConfig || null);
      setDataLoaded(true);
    }
  }, []);

  // Quick helper lookup tables to filter child records correctly
  const bankAccountsMap = useMemo(() => {
    const map: { [id_acc: string]: string } = {};
    bankAccounts.forEach(acc => {
      map[acc.id] = acc.companyId;
    });
    return map;
  }, [bankAccounts]);

  const installmentsMap = useMemo(() => {
    const map: { [id_install: string]: string } = {};
    loans.forEach(l => {
      map[l.id] = l.companyId;
    });
    // For installments mapping, we match installment loanId to get its companyId
    const out: { [id: string]: string } = {};
    installments.forEach(inst => {
      out[inst.id] = map[inst.loanId] || '';
    });
    return out;
  }, [loans, installments]);

  const activeCompany = useMemo(() => {
    return companies.find(c => c.id === activeCompanyId) || companies[0];
  }, [companies, activeCompanyId]);

  // Log helper for Audit Trail
  const logAction = (accion: string, modulo: string, usuarioOverride?: string) => {
    const formatTime = (date: Date) => {
      return date.toTimeString().split(' ')[0];
    };
    const formatDate = (date: Date) => {
      return date.toISOString().split('T')[0];
    };
    const now = new Date();
    
    // Fallback to currently active user, or override from login, or 'Sistema'
    const userDisplay = usuarioOverride || (activeUser ? `${activeUser.nombre} ${activeUser.apellido}` : 'Sistema');
    
    const newLog: AuditLog = {
      id: `al-${Date.now()}`,
      usuario: userDisplay,
      accion,
      modulo,
      fecha: formatDate(now),
      hora: formatTime(now),
      ip: '190.113.115.12' // Standard client audit session IP
    };
    
    setAuditLogs(prev => {
      const updated = [newLog, ...prev];
      saveERPData('erp_audit_logs', updated);
      return updated;
    });
  };

  const handleUpdateConfig = (newConfig: SystemConfig) => {
    setSystemConfig(newConfig);
    saveERPData('erp_system_config', newConfig);
    logAction('Configuración general de sistema actualizada', 'Configuración');
  };

  // Auth Callbacks
  const handleLogin = (user: User) => {
    setActiveUser(user);
    saveERPData('erp_active_user', user);
    logAction('Inicio de sesión de auditor exitoso', 'Seguridad', `${user.nombre} ${user.apellido}`);
  };

  const handleRegisterUser = (name: string, lastname: string, email: string, phone: string, role: UserRole) => {
    const newUser: User = {
      id_usuario: `u-${Date.now()}`,
      nombre: name,
      apellido: lastname,
      correo: email,
      telefono: phone,
      rol: role,
      fecha_registro: new Date().toISOString().split('T')[0],
      estado: 'Activo'
    };

    const updated = [...users, newUser];
    setUsers(updated);
    saveERPData('erp_users', updated);
    logAction(`Creación de usuario: ${name} ${lastname} (${role})`, 'Usuarios');
    return newUser;
  };

  const handleLogout = () => {
    if (activeUser) {
      logAction('Cierre de sesión de auditor', 'Seguridad');
    }
    setActiveUser(null);
    localStorage.removeItem('erp_active_user');
  };

  const handleEditUser = (id: string, nombre: string, apellido: string, correo: string, telefono: string, rol: UserRole, estado: 'Activo' | 'Inactivo') => {
    const updated = users.map(u => u.id_usuario === id ? { ...u, nombre, apellido, correo, telefono, rol, estado } : u);
    setUsers(updated);
    saveERPData('erp_users', updated);
    logAction(`Modificación de usuario: ${nombre} ${apellido} (${rol}) - Estado: ${estado}`, 'Usuarios');
  };

  const handleResetPassword = (id: string, name: string) => {
    logAction(`Restablecimiento de contraseña de usuario: ${name}`, 'Usuarios');
  };

  const handleClearLogs = () => {
    const defaultLogs = [
      {
        id: `al-${Date.now()}`,
        usuario: activeUser ? `${activeUser.nombre} ${activeUser.apellido}` : 'Sistema',
        accion: 'Bitácora depurada por requerimiento de mantenimiento',
        modulo: 'Seguridad',
        fecha: new Date().toISOString().split('T')[0],
        hora: new Date().toTimeString().split(' ')[0],
        ip: '190.113.115.12'
      }
    ];
    setAuditLogs(defaultLogs);
    saveERPData('erp_audit_logs', defaultLogs);
  };

  const handleExportFullDatabase = () => {
    const backupObj = {
      version: "Contapro-ERP-Backup-v1",
      timestamp: new Date().toISOString(),
      activeUser,
      activeCompanyId,
      users,
      companies,
      suppliers,
      clients,
      purchases,
      sales,
      expenses,
      loans,
      installments,
      assets,
      bankAccounts,
      bankMovements,
      ledgerEntries,
      auditLogs,
      systemConfig
    };
    const dataString = JSON.stringify(backupObj, null, 2);
    const blob = new Blob([dataString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contapro_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Exportación total de base de datos descargada', 'Configuración');
  };

  const handleRestoreBackup = (backupData: string) => {
    try {
      const parsed = JSON.parse(backupData);
      if (parsed.version !== "Contapro-ERP-Backup-v1") {
        return false;
      }
      if (parsed.users) { setUsers(parsed.users); saveERPData('erp_users', parsed.users); }
      if (parsed.companies) { setCompanies(parsed.companies); saveERPData('erp_companies', parsed.companies); }
      if (parsed.suppliers) { setSuppliers(parsed.suppliers); saveERPData('erp_suppliers', parsed.suppliers); }
      if (parsed.clients) { setClients(parsed.clients); saveERPData('erp_clients', parsed.clients); }
      if (parsed.purchases) { setPurchases(parsed.purchases); saveERPData('erp_purchases', parsed.purchases); }
      if (parsed.sales) { setSales(parsed.sales); saveERPData('erp_sales', parsed.sales); }
      if (parsed.expenses) { setExpenses(parsed.expenses); saveERPData('erp_expenses', parsed.expenses); }
      if (parsed.loans) { setLoans(parsed.loans); saveERPData('erp_loans', parsed.loans); }
      if (parsed.installments) { setInstallments(parsed.installments); saveERPData('erp_installments', parsed.installments); }
      if (parsed.assets) { setAssets(parsed.assets); saveERPData('erp_assets', parsed.assets); }
      if (parsed.bankAccounts) { setBankAccounts(parsed.bankAccounts); saveERPData('erp_bank_accounts', parsed.bankAccounts); }
      if (parsed.bankMovements) { setBankMovements(parsed.bankMovements); saveERPData('erp_bank_movements', parsed.bankMovements); }
      if (parsed.ledgerEntries) { setLedgerEntries(parsed.ledgerEntries); saveERPData('erp_ledger_entries', parsed.ledgerEntries); }
      if (parsed.auditLogs) { setAuditLogs(parsed.auditLogs); saveERPData('erp_audit_logs', parsed.auditLogs); }
      if (parsed.systemConfig) { setSystemConfig(parsed.systemConfig); saveERPData('erp_system_config', parsed.systemConfig); }
      if (parsed.activeCompanyId) { setActiveCompanyId(parsed.activeCompanyId); saveERPData('erp_active_company_id', parsed.activeCompanyId); }
      if (parsed.activeUser) { setActiveUser(parsed.activeUser); saveERPData('erp_active_user', parsed.activeUser); }
      return true;
    } catch (err) {
      return false;
    }
  };

  // Company management callbacks
  const handleSelectCompany = (id: string) => {
    setActiveCompanyId(id);
    saveERPData('erp_active_company_id', id);
  };

  const handleCreateCompany = (newComp: Omit<Company, 'id'>) => {
    const comp: Company = {
      ...newComp,
      id: `c-${Date.now()}`,
      certificados: [],
      documentosLegales: []
    };
    const updated = [...companies, comp];
    setCompanies(updated);
    setActiveCompanyId(comp.id);
    saveERPData('erp_companies', updated);
    saveERPData('erp_active_company_id', comp.id);
    logAction(`Creación de empresa: ${comp.nombreComercial}`, 'Empresas');
  };

  const handleUpdateCompany = (updatedCompany: Company) => {
    const updated = companies.map(c => c.id === updatedCompany.id ? updatedCompany : c);
    setCompanies(updated);
    saveERPData('erp_companies', updated);
    logAction(`Modificación de datos de empresa: ${updatedCompany.nombreComercial}`, 'Empresas');
  };

  // ----------------------------------------------------
  // INTEGRATED FINANCIAL CASCADE WORKFLOW HANDLERS (ERP SAC)
  // ----------------------------------------------------

  // 1. ADD SUPPLIER
  const handleAddSupplier = (sup: Omit<Supplier, 'id' | 'companyId'>) => {
    const item: Supplier = {
      ...sup,
      id: `s-${Date.now()}`,
      companyId: activeCompanyId
    };
    const updated = [...suppliers, item];
    setSuppliers(updated);
    saveERPData('erp_suppliers', updated);
  };

  // 2. ADD PURCHASE (CASCADES DOUBLE ENTRY AND TREASURY ACTION)
  const handleAddPurchase = (pur: Omit<Purchase, 'id' | 'companyId'>) => {
    const newId = `p-${Date.now()}`;
    const item: Purchase = {
      ...pur,
      id: newId,
      companyId: activeCompanyId
    };

    // a. Record Purchase Ledger Entry (Debit 601 Compras/Debit 641 Impuesto, Credit 421 Proveedores or 104 Banco)
    const ledgerDebit1: LedgerEntry = {
      id: `le-${Date.now()}-1`,
      companyId: activeCompanyId,
      fecha: pur.fecha,
      glosa: `REGISTRO FACTURA DE COMPRA ${pur.facturaNumero} - ${pur.concepto}`,
      cuentaDebe: '601',
      cuentaHaber: pur.estado === 'Pagado' ? '104' : '421',
      monto: pur.subtotal
    };
    const ledgerDebit2: LedgerEntry = {
      id: `le-${Date.now()}-2`,
      companyId: activeCompanyId,
      fecha: pur.fecha,
      glosa: `REGISTRO IMPUESTO IGV FACTURA ${pur.facturaNumero}`,
      cuentaDebe: '641',
      cuentaHaber: pur.estado === 'Pagado' ? '104' : '421',
      monto: pur.impuesto
    };

    const updatedLedgers = [...ledgerEntries, ledgerDebit1, ledgerDebit2];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);

    // b. If directly paid, register cash/bank movement in primary bank account
    if (pur.estado === 'Pagado') {
      const bMove: BankMovement = {
        id: `bm-${Date.now()}`,
        accountId: 'ba1', // Primary account BCP Commercial
        fecha: pur.fecha,
        descripcion: `PAGO DE PROVEEDOR FACTURA ${pur.facturaNumero}`,
        monto: pur.total,
        tipo: 'Egreso',
        conciliado: true
      };
      const updatedMovements = [...bankMovements, bMove];
      setBankMovements(updatedMovements);
      saveERPData('erp_bank_movements', updatedMovements);
    }

    const updatedPurchases = [...purchases, item];
    setPurchases(updatedPurchases);
    saveERPData('erp_purchases', updatedPurchases);
  };

  const handleDeletePurchase = (id: string) => {
    const updated = purchases.filter(p => p.id !== id);
    setPurchases(updated);
    saveERPData('erp_purchases', updated);
  };

  const handlePayPurchase = (id: string) => {
    let purName = '';
    let purTotal = 0;
    let purFecha = '';

    const updatedPurchases = purchases.map(p => {
      if (p.id === id) {
        purName = p.facturaNumero;
        purTotal = p.total;
        purFecha = p.fecha;
        return { ...p, estado: 'Pagado' as const };
      }
      return p;
    });

    setPurchases(updatedPurchases);
    saveERPData('erp_purchases', updatedPurchases);

    // Write cash flow outtake
    const bMove: BankMovement = {
      id: `bm-${Date.now()}`,
      accountId: 'ba1',
      fecha: new Date().toISOString().split('T')[0],
      descripcion: `LIQUIDACION DE FACTURA DE COMPRA PENDIENTE ${purName}`,
      monto: purTotal,
      tipo: 'Egreso',
      conciliado: true
    };
    const updatedMovements = [...bankMovements, bMove];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);

    // Debit accounts payable (421), Credit cash bank (104)
    const ledgerPay: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: new Date().toISOString().split('T')[0],
      glosa: `PAGO FACTURA COMPRA ${purName}`,
      cuentaDebe: '421',
      cuentaHaber: '104',
      monto: purTotal
    };
    const updatedLedgers = [...ledgerEntries, ledgerPay];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);
  };

  // 3. CLIENTS & SALES INTEGRATION
  const handleAddClient = (cli: Omit<Client, 'id' | 'companyId'>) => {
    const item: Client = {
      ...cli,
      id: `cl-${Date.now()}`,
      companyId: activeCompanyId
    };
    const updated = [...clients, item];
    setClients(updated);
    saveERPData('erp_clients', updated);
  };

  const handleAddSale = (sal: Omit<Sale, 'id' | 'companyId'>) => {
    const newId = `sa-${Date.now()}`;
    const item: Sale = {
      ...sal,
      id: newId,
      companyId: activeCompanyId
    };

    // a. Record Sales ledger entries (Debit 104 or 121, Credit 701 sales revenues/641 taxes)
    const ledgerDebit1: LedgerEntry = {
      id: `le-${Date.now()}-1`,
      companyId: activeCompanyId,
      fecha: sal.fecha,
      glosa: `REGISTRO FACTURA VENTA DE SERVICIOS ${sal.facturaNumero}`,
      cuentaDebe: sal.estado === 'Cobrado' ? '104' : '121',
      cuentaHaber: '701',
      monto: sal.subtotal
    };
    const ledgerDebit2: LedgerEntry = {
      id: `le-${Date.now()}-2`,
      companyId: activeCompanyId,
      fecha: sal.fecha,
      glosa: `IMPUESTO IGV FACTURA VENTA ${sal.facturaNumero}`,
      cuentaDebe: sal.estado === 'Cobrado' ? '104' : '121',
      cuentaHaber: '641',
      monto: sal.impuesto
    };

    const updatedLedgers = [...ledgerEntries, ledgerDebit1, ledgerDebit2];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);

    // b. If collected straight, inject cash balance
    if (sal.estado === 'Cobrado') {
      const bMove: BankMovement = {
        id: `bm-${Date.now()}`,
        accountId: 'ba1',
        fecha: sal.fecha,
        descripcion: `COBRO CLIENTE DE SERVICIOS EXTRAS FRACTURA ${sal.facturaNumero}`,
        monto: sal.total,
        tipo: 'Ingreso',
        conciliado: true
      };
      const updatedMovements = [...bankMovements, bMove];
      setBankMovements(updatedMovements);
      saveERPData('erp_bank_movements', updatedMovements);
    }

    const updatedSales = [...sales, item];
    setSales(updatedSales);
    saveERPData('erp_sales', updatedSales);
  };

  const handleDeleteSale = (id: string) => {
    const updated = sales.filter(s => s.id !== id);
    setSales(updated);
    saveERPData('erp_sales', updated);
  };

  const handleCollectSale = (id: string) => {
    let sNo = '';
    let sTotal = 0;

    const updatedSales = sales.map(s => {
      if (s.id === id) {
        sNo = s.facturaNumero;
        sTotal = s.total;
        return { ...s, estado: 'Cobrado' as const };
      }
      return s;
    });

    setSales(updatedSales);
    saveERPData('erp_sales', updatedSales);

    // Bank statement inject
    const bMove: BankMovement = {
      id: `bm-${Date.now()}`,
      accountId: 'ba1',
      fecha: new Date().toISOString().split('T')[0],
      descripcion: `COBRO DE FACTURA DE VENTAS PENDIENTE ${sNo}`,
      monto: sTotal,
      tipo: 'Ingreso',
      conciliado: true
    };
    const updatedMovements = [...bankMovements, bMove];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);

    // Double entry: Debit Bank (104), Credit accounts receivable (121)
    const ledgerPay: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: new Date().toISOString().split('T')[0],
      glosa: `COBRO ASOCIADO FACTURA ${sNo}`,
      cuentaDebe: '104',
      cuentaHaber: '121',
      monto: sTotal
    };
    const updatedLedgers = [...ledgerEntries, ledgerPay];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);
  };

  // 4. SMART EXPENSES AUDITING INJECTS
  const handleAddExpense = (exp: Omit<Expense, 'id' | 'companyId'>) => {
    const newId = `exp-${Date.now()}`;
    const item: Expense = {
      ...exp,
      id: newId,
      companyId: activeCompanyId
    };

    // Exp code definition matching Plan de cuentas
    let expCode = '651'; // others
    if (exp.categoria === 'Salarios') expCode = '621';
    else if (exp.categoria === 'Servicios públicos') expCode = '631';
    else if (exp.categoria === 'Internet') expCode = '632';
    else if (exp.categoria === 'Transporte') expCode = '633';
    else if (exp.categoria === 'Mantenimiento') expCode = '651';
    else if (exp.categoria === 'Impuestos') expCode = '641';

    // ledger entries (Debit expCode, Credit 101/104)
    const ledgerDb: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: exp.fecha,
      glosa: `GASTO OPERATIVO REGISTRADO: ${exp.descripcion}`,
      cuentaDebe: expCode,
      cuentaHaber: '101', // Outflow cash
      monto: exp.monto
    };
    const updatedLedgers = [...ledgerEntries, ledgerDb];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);

    // register bank statement move right away
    const bMove: BankMovement = {
      id: `bm-${Date.now()}`,
      accountId: 'ba2', // Petty cash box
      fecha: exp.fecha,
      descripcion: `GASTO CHICO DIRECTO - ${exp.descripcion}`,
      monto: exp.monto,
      tipo: 'Egreso',
      conciliado: true
    };
    const updatedMovements = [...bankMovements, bMove];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);

    const updatedExpenses = [...expenses, item];
    setExpenses(updatedExpenses);
    saveERPData('erp_expenses', updatedExpenses);
  };

  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter(e => e.id !== id);
    setExpenses(updated);
    saveERPData('erp_expenses', updated);
  };

  // 5. CORPORATE BANKING LOANS CASCADE
  const handleAddLoan = (loan: Omit<Loan, 'id' | 'companyId'>, customInstallments: LoanInstallment[]) => {
    const loanId = `l-${Date.now()}`;
    const item: Loan = {
      ...loan,
      id: loanId,
      companyId: activeCompanyId
    };

    // Map correct loan indices to child installments
    const finalInsts = customInstallments.map(ins => ({
      ...ins,
      id: `li-${Date.now()}-${ins.numero}`,
      loanId: loanId
    }));

    // ledger entry: Debit 104 [Bank account], Credit 451 [Obligations]
    const ledgerDb: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: loan.fechaInicio,
      glosa: `DESEMBOLSO DE MUTUO PRESTAMO BANCARIO - ${loan.banco}`,
      cuentaDebe: '104',
      cuentaHaber: '451',
      monto: loan.monto
    };
    const updatedLedgers = [...ledgerEntries, ledgerDb];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);

    // Bank movement (Ingreso)
    const bMove: BankMovement = {
      id: `bm-${Date.now()}`,
      accountId: 'ba1',
      fecha: loan.fechaInicio,
      descripcion: `INGRESO LIQUIDEZ PRESTAMO DESEMBOLSADO ${loan.banco}`,
      monto: loan.monto,
      tipo: 'Ingreso',
      conciliado: true
    };
    const updatedMovements = [...bankMovements, bMove];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);

    const updatedLoans = [...loans, item];
    const updatedInstallments = [...installments, ...finalInsts];

    setLoans(updatedLoans);
    setInstallments(updatedInstallments);

    saveERPData('erp_loans', updatedLoans);
    saveERPData('erp_installments', updatedInstallments);
  };

  const handleDeleteLoan = (loanId: string) => {
    const updatedLoans = loans.filter(l => l.id !== loanId);
    const updatedInstallments = installments.filter(i => i.loanId !== loanId);
    setLoans(updatedLoans);
    setInstallments(updatedInstallments);
    saveERPData('erp_loans', updatedLoans);
    saveERPData('erp_installments', updatedInstallments);
  };

  const handlePayInstallment = (installmentId: string) => {
    let installNo = 0;
    let installCapital = 0;
    let installInterest = 0;
    let installTotal = 0;
    let loanBankLabel = '';

    const updatedInst = installments.map(inst => {
      if (inst.id === installmentId) {
        installNo = inst.numero;
        installCapital = inst.capital;
        installInterest = inst.interes;
        installTotal = inst.total;
        
        // Find matching bank name
        const associated = loans.find(l => l.id === inst.loanId);
        if (associated) loanBankLabel = associated.banco;

        return { ...inst, estado: 'Pagado' as const };
      }
      return inst;
    });

    setInstallments(updatedInst);
    saveERPData('erp_installments', updatedInst);

    // debit liability balance (451) and interest exp (659), credit cash bank (104)
    const lePay: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: new Date().toISOString().split('T')[0],
      glosa: `AMORTIZACION CUOTA #${installNo} PRESTAMO ${loanBankLabel}`,
      cuentaDebe: '451',
      cuentaHaber: '104',
      monto: installCapital
    };
    const leInterest: LedgerEntry = {
      id: `le-${Date.now()}-i`,
      companyId: activeCompanyId,
      fecha: new Date().toISOString().split('T')[0],
      glosa: `PAGO INTERES CORRIENTE CUOTA #${installNo}`,
      cuentaDebe: '659', // Depreciation / interest charges code
      cuentaHaber: '104',
      monto: installInterest
    };

    const updatedLedgers = [...ledgerEntries, lePay, leInterest];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);

    // Bank movement (Egreso)
    const bMove: BankMovement = {
      id: `bm-${Date.now()}`,
      accountId: 'ba1',
      fecha: new Date().toISOString().split('T')[0],
      descripcion: `TRANSFERENCIA AMORTIZACION DE CUOTA FINANCIERA PRESTAMO ${loanBankLabel}`,
      monto: installTotal,
      tipo: 'Egreso',
      conciliado: true
    };
    const updatedMovements = [...bankMovements, bMove];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);
  };

  // 6. FIXED ASSETS PATRIMONIAL INJECTS
  const handleAddAsset = (asset: Omit<FixedAsset, 'id' | 'companyId'>) => {
    const assetId = `ast-${Date.now()}`;
    const item: FixedAsset = {
      ...asset,
      id: assetId,
      companyId: activeCompanyId
    };

    // Ledger entries Debit 331 fixed assets, Credit 104 bank account cash
    const leAsset: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: asset.fechaAdquisicion,
      glosa: `COMPRA E REGISTRO ADQUISICION DE BIEN ACTIVO FIJO ${asset.nombre}`,
      cuentaDebe: '331',
      cuentaHaber: '104',
      monto: asset.valor
    };
    const updatedLedgers = [...ledgerEntries, leAsset];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);

    // Bank statement outflow right away!
    const bMove: BankMovement = {
      id: `bm-${Date.now()}`,
      accountId: 'ba1',
      fecha: asset.fechaAdquisicion,
      descripcion: `PAGO DE ACTIVO PATRIMONIAL TANGIBLE COMPRA ${asset.nombre}`,
      monto: asset.valor,
      tipo: 'Egreso',
      conciliado: true
    };
    const updatedMovements = [...bankMovements, bMove];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);

    const updatedAssets = [...assets, item];
    setAssets(updatedAssets);
    saveERPData('erp_assets', updatedAssets);
  };

  const handleDeleteAsset = (id: string) => {
    const updated = assets.filter(a => a.id !== id);
    setAssets(updated);
    saveERPData('erp_assets', updated);
  };

  const handleAddMaintenance = (assetId: string, maint: { fecha: string; descripcion: string; costo: number }) => {
    const maintId = `maint-${Date.now()}`;
    const updatedAssets = assets.map(a => {
      if (a.id === assetId) {
        return {
          ...a,
          mantenimientos: [
            ...(a.mantenimientos || []),
            { ...maint, id: maintId }
          ]
        };
      }
      return a;
    });

    setAssets(updatedAssets);
    saveERPData('erp_assets', updatedAssets);

    // Trigger an integrated Expense event to automatically draft appropriate outflows and double entries!
    handleAddExpense({
      fecha: maint.fecha,
      categoria: 'Mantenimiento',
      descripcion: `Mtto Activo Fijo: ${maint.descripcion}`,
      monto: maint.costo
    });
  };

  // 7. CASH BANK DIRECT ACTIONS
  const handleAddAccount = (acc: Omit<BankAccount, 'id' | 'companyId'>) => {
    const accItem: BankAccount = {
      ...acc,
      id: `ba-${Date.now()}`,
      companyId: activeCompanyId
    };

    // Ledger entries Debit 104, Credit 501
    const leOp: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: new Date().toISOString().split('T')[0],
      glosa: `APERTURA CUENTA DE ENCAJE / FONDO AUDITOR EN ${acc.nombreBanco}`,
      cuentaDebe: '104',
      cuentaHaber: '501',
      monto: acc.saldoInicial
    };
    const updatedLedgers = [...ledgerEntries, leOp];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);

    const updatedAccounts = [...bankAccounts, accItem];
    setBankAccounts(updatedAccounts);
    saveERPData('erp_bank_accounts', updatedAccounts);
  };

  const handleAddMovement = (mvt: Omit<BankMovement, 'id'>) => {
    const moveItem: BankMovement = {
      ...mvt,
      id: `bm-${Date.now()}`
    };
    const updatedMovements = [...bankMovements, moveItem];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);
  };

  const handleModifyMovementState = (mvtId: string, conciliated: boolean) => {
    const updatedMovements = bankMovements.map(m => m.id === mvtId ? { ...m, conciliado: conciliated } : m);
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);
  };

  const handleTransferFunds = (sourceId: string, destId: string, amount: number, concept: string) => {
    const m1Id = `bm-${Date.now()}-src`;
    const m2Id = `bm-${Date.now()}-dest`;

    const m1: BankMovement = {
      id: m1Id,
      accountId: sourceId,
      fecha: new Date().toISOString().split('T')[0],
      descripcion: `TRASPASO INTERNO EGRESO: ${concept}`,
      monto: amount,
      tipo: 'Egreso',
      conciliado: true
    };

    const m2: BankMovement = {
      id: m2Id,
      accountId: destId,
      fecha: new Date().toISOString().split('T')[0],
      descripcion: `TRASPASO INTERNO INGRESO: ${concept}`,
      monto: amount,
      tipo: 'Ingreso',
      conciliado: true
    };

    const updatedMovements = [...bankMovements, m1, m2];
    setBankMovements(updatedMovements);
    saveERPData('erp_bank_movements', updatedMovements);

    // Ledger audit track entry balancing (Debit 104 bank, Credit 104 bank)
    const ledgerTrsf: LedgerEntry = {
      id: `le-${Date.now()}`,
      companyId: activeCompanyId,
      fecha: new Date().toISOString().split('T')[0],
      glosa: `REGISTRO TRANSFERENCIA DE TESORERIA INTERBANCOS - ${concept}`,
      cuentaDebe: '104',
      cuentaHaber: '104',
      monto: amount
    };
    const updatedLedgers = [...ledgerEntries, ledgerTrsf];
    setLedgerEntries(updatedLedgers);
    saveERPData('erp_ledger_entries', updatedLedgers);
  };

  // Prevent compiling while state not yet read
  if (!dataLoaded) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] flex flex-col items-center justify-center font-sans">
        <RefreshCw className="h-10 w-10 text-indigo-500 animate-spin mb-4" />
        <h1 className="text-xl font-bold text-white uppercase tracking-wider">Cargando ContaPro ERP...</h1>
        <p className="text-xs text-white/40 mt-1">Estructurando plan contable y base de datos local</p>
      </div>
    );
  }

  // ----------------------------------------------------
  // RENDER CONTROLLER
  // ----------------------------------------------------

  if (activeUser === null) {
    return (
      <Authentication 
        onLoginSuccess={handleLogin} 
        users={users} 
        onRegisterUser={handleRegisterUser} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] flex flex-col md:flex-row font-sans text-[#E0E0E6]">
      
      {/* LEFT SIDEBAR DESIGN - SAP/ODOO GRADE */}
      <aside className={`w-full md:w-64 bg-[#121217] border-r border-white/5 text-slate-300 flex-col justify-between shrink-0 md:flex ${
        mobileMenuOpen ? 'flex fixed inset-y-0 left-0 z-40' : 'hidden'
      }`}>
        <div className="flex flex-col h-full justify-between">
          
          <div className="space-y-6 animate-fade-in">
            
            {/* Header Brand */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-[#0D0D11]">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-600 text-white rounded-lg shadow-lg shadow-indigo-500/20">
                  <Landmark className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-sm font-black text-white uppercase tracking-wider leading-none">ContaPro ERP</h1>
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mt-0.5 block">SISTEMA WEB</span>
                </div>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)} 
                className="md:hidden text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Selected active company details widget */}
            <div className="px-4">
              <div className="p-3 bg-[#16161D] rounded-xl border border-white/5 flex items-center gap-2.5 shadow-sm">
                {activeCompany?.logo ? (
                  <img src={activeCompany.logo} alt="Logo" className="w-8 h-8 rounded-lg object-cover bg-white" />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                    {activeCompany?.nombreComercial?.slice(0, 2).toUpperCase() || 'CP'}
                  </div>
                )}
                <div className="overflow-hidden flex-1">
                  <p className="text-xs font-black text-white truncate">{activeCompany?.nombreComercial}</p>
                  <p className="text-[9px] text-[#A0A0AB] truncate">RUC: {activeCompany?.ruc}</p>
                  <p className="text-[9px] text-indigo-400 font-semibold uppercase mt-0.5">Ejercicio: {activeCompany?.anoFiscal}</p>
                </div>
                <button 
                  onClick={() => { setActiveModule('companies'); setMobileMenuOpen(false); }}
                  className="p-1 text-slate-400 hover:text-white hover:bg-white/5 rounded-md transition"
                  title="Administrar Empresas"
                >
                  <Building2 className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Menu Nav Routing Option List */}
            <nav className="px-3 space-y-1">
              <button
                onClick={() => { setActiveModule('dashboard'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'dashboard' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 className="h-4.5 w-4.5 text-indigo-400 select-none group-hover:text-white" /> Dashboard Ejecutivo
              </button>

              <button
                onClick={() => { setActiveModule('companies'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'companies' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Building2 className="h-4.5 w-4.5 text-indigo-400 select-none" /> Registro de Empresas
              </button>

              <button
                onClick={() => { setActiveModule('sales'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'sales' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Briefcase className="h-4.5 w-4.5 text-indigo-400 select-none" /> Facturación de Ventas
              </button>

              <button
                onClick={() => { setActiveModule('purchases'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'purchases' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Receipt className="h-4.5 w-4.5 text-indigo-400 select-none" /> Compras y Provisiones
              </button>

              <button
                onClick={() => { setActiveModule('expenses'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'expenses' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Tag className="h-4.5 w-4.5 text-indigo-400 select-none" /> Gastos Operativos
              </button>

              <button
                onClick={() => { setActiveModule('loans'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'loans' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Coins className="h-4.5 w-4.5 text-indigo-400 select-none" /> Créditos Bancarios
              </button>

              <button
                onClick={() => { setActiveModule('assets'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'assets' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Cpu className="h-4.5 w-4.5 text-indigo-400 select-none" /> Activos Fijos
              </button>

              <button
                onClick={() => { setActiveModule('banking'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'banking' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wallet className="h-4.5 w-4.5 text-indigo-400 select-none" /> Caja y Bancos
              </button>

              <button
                onClick={() => { setActiveModule('reports'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'reports' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="h-4.5 w-4.5 text-indigo-400 select-none" /> Libros e Informes
              </button>

              <button
                onClick={() => { setActiveModule('users'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'users' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Shield className="h-4.5 w-4.5 text-indigo-400 select-none" /> Permisos y Usuarios
              </button>

              <button
                onClick={() => { setActiveModule('audit'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'audit' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Activity className="h-4.5 w-4.5 text-indigo-400 select-none" /> Bitácora / Auditoría
              </button>

              <button
                onClick={() => { setActiveModule('settings'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeModule === 'settings' 
                    ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/10' 
                    : 'hover:bg-[#16161D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Settings className="h-4.5 w-4.5 text-indigo-400 select-none" /> Configuración ERP
              </button>
            </nav>

          </div>

          {/* Current Auditor profile info & Logout widgets */}
          <div className="p-4 border-t border-white/5 space-y-3 bg-[#0D0D11]/50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-indigo-950 flex items-center justify-center font-bold text-indigo-300 border border-indigo-500/30 shrink-0 select-none">
                {activeUser.nombre.slice(0,1)}{activeUser.apellido.slice(0,1)}
              </div>
              <div className="overflow-hidden leading-snug">
                <p className="text-xs font-bold text-white truncate">{activeUser.nombre} {activeUser.apellido}</p>
                <span className="text-[10px] text-indigo-400 font-semibold block">{activeUser.rol}</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 border border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500 text-rose-400 hover:text-rose-300 rounded-lg text-[11px] font-bold transition duration-200 tracking-wide cursor-pointer text-center"
            >
              <LogOut className="h-3.5 w-3.5" /> CERRAR SESIÓN AUDITOR
            </button>
          </div>

        </div>
      </aside>

      {/* MOBILE HEADER FOR RESPONSIVE MENU */}
      <header className="bg-[#121217] border-b border-white/5 text-white flex items-center justify-between px-5 py-3 md:hidden sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-indigo-500" />
          <span className="text-xs font-black uppercase tracking-wider">ContaPro ERP</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          className="p-1 focus:outline-none text-slate-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* MAIN SCREEN AREA */}
      <main className="flex-1 min-w-0 p-5 md:p-8 space-y-6 overflow-y-auto bg-[#0A0A0C]">
        
        {/* Dynamic header title based on active tab */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-white/5 bg-[#0D0D11] p-5 rounded-2xl shadow-sm">
          <div>
            <h1 className="text-lg md:text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2 font-sans select-none">
              {activeModule === 'dashboard' && 'Dashboard de Junta Ejecutiva'}
              {activeModule === 'companies' && 'Directorio de Sociedades'}
              {activeModule === 'sales' && 'Módulo de Facturación y Cuentas por Cobrar'}
              {activeModule === 'purchases' && 'Módulo de Abastecimiento y Cuentas por Pagar'}
              {activeModule === 'expenses' && 'Módulo de Gastos y Costos Corrientes'}
              {activeModule === 'loans' && 'Módulo de Préstamos y Pasivos Financieros'}
              {activeModule === 'assets' && 'Módulo de Control de Activos Fijos'}
              {activeModule === 'banking' && 'Módulo Contable de Caja y Bancos'}
              {activeModule === 'reports' && 'Balanceros, Informes y Libros Diario / Mayor'}
              {activeModule === 'users' && 'Gestión de Usuarios y Permisos de Acceso'}
              {activeModule === 'audit' && 'Bitácora del Sistema y Trazabilidad de Auditor'}
              {activeModule === 'settings' && 'Panel de Configuración y Respaldos Inyectables'}
            </h1>
            <p className="text-xs text-white/50 mt-1">
              Administración financiera integral | <strong className="text-indigo-400">{activeCompany?.nombreComercial}</strong> | Auditor activo: <strong className="text-white">{activeUser.nombre} {activeUser.apellido}</strong>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-500/20 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Sistema Activo
            </span>
          </div>
        </div>

        {/* Dynamic component routing panels */}
        <div className="animate-fade-in">
          {activeModule === 'dashboard' && (
            <Dashboard 
              company={activeCompany}
              purchases={purchases.filter(p => p.companyId === activeCompanyId)}
              sales={sales.filter(s => s.companyId === activeCompanyId)}
              expenses={expenses.filter(e => e.companyId === activeCompanyId)}
              loans={loans.filter(l => l.companyId === activeCompanyId)}
              installments={installments.filter(i => installmentsMap[i.id] === activeCompanyId)}
              assets={assets.filter(a => a.companyId === activeCompanyId)}
              clients={clients.filter(c => c.companyId === activeCompanyId)}
              suppliers={suppliers.filter(s => s.companyId === activeCompanyId)}
              bankAccounts={bankAccounts.filter(b => b.companyId === activeCompanyId)}
            />
          )}

          {activeModule === 'companies' && (
            <Companies 
              companies={companies}
              activeCompanyId={activeCompanyId}
              onSelectCompany={handleSelectCompany}
              onCreateCompany={handleCreateCompany}
              onUpdateCompany={handleUpdateCompany}
            />
          )}

          {activeModule === 'sales' && (
            <SalesClients 
              company={activeCompany}
              clients={clients.filter(c => c.companyId === activeCompanyId)}
              sales={sales.filter(s => s.companyId === activeCompanyId)}
              onAddClient={handleAddClient}
              onAddSale={handleAddSale}
              onDeleteSale={handleDeleteSale}
              onCollectSale={handleCollectSale}
            />
          )}

          {activeModule === 'purchases' && (
            <PurchasesSuppliers 
              company={activeCompany}
              suppliers={suppliers.filter(s => s.companyId === activeCompanyId)}
              purchases={purchases.filter(p => p.companyId === activeCompanyId)}
              onAddSupplier={handleAddSupplier}
              onAddPurchase={handleAddPurchase}
              onDeletePurchase={handleDeletePurchase}
              onPayPurchase={handlePayPurchase}
            />
          )}

          {activeModule === 'expenses' && (
            <Expenses 
              company={activeCompany}
              expenses={expenses.filter(e => e.companyId === activeCompanyId)}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activeModule === 'loans' && (
            <Loans 
              company={activeCompany}
              loans={loans.filter(l => l.companyId === activeCompanyId)}
              installments={installments.filter(i => installmentsMap[i.id] === activeCompanyId)}
              onAddLoan={handleAddLoan}
              onDeleteLoan={handleDeleteLoan}
              onPayInstallment={handlePayInstallment}
            />
          )}

          {activeModule === 'assets' && (
            <Assets 
              company={activeCompany}
              assets={assets.filter(a => a.companyId === activeCompanyId)}
              onAddAsset={handleAddAsset}
              onDeleteAsset={handleDeleteAsset}
              onAddMaintenance={handleAddMaintenance}
            />
          )}

          {activeModule === 'banking' && (
            <Banking 
              company={activeCompany}
              accounts={bankAccounts.filter(a => a.companyId === activeCompanyId)}
              movements={bankMovements.filter(m => bankAccountsMap[m.accountId] === activeCompanyId)}
              onAddAccount={handleAddAccount}
              onAddMovement={handleAddMovement}
              onModifyMovementState={handleModifyMovementState}
              onTransferFunds={handleTransferFunds}
            />
          )}

          {activeModule === 'reports' && (
            <FinancialReports 
              company={activeCompany}
              purchases={purchases.filter(p => p.companyId === activeCompanyId)}
              sales={sales.filter(s => s.companyId === activeCompanyId)}
              expenses={expenses.filter(e => e.companyId === activeCompanyId)}
              loans={loans.filter(l => l.companyId === activeCompanyId)}
              installments={installments.filter(i => installmentsMap[i.id] === activeCompanyId)}
              assets={assets.filter(a => a.companyId === activeCompanyId)}
              bankAccounts={bankAccounts.filter(b => b.companyId === activeCompanyId)}
              bankMovements={bankMovements.filter(bm => bankAccountsMap[bm.accountId] === activeCompanyId)}
              ledgerEntries={ledgerEntries.filter(le => le.companyId === activeCompanyId)}
            />
          )}

          {activeModule === 'users' && (
            <Users 
              users={users}
              activeUser={activeUser}
              onAddUser={handleRegisterUser}
              onEditUser={handleEditUser}
              onResetPassword={handleResetPassword}
              logAction={logAction}
            />
          )}

          {activeModule === 'audit' && (
            <SystemLog 
              logs={auditLogs}
              onClearLogs={handleClearLogs}
            />
          )}

          {activeModule === 'settings' && (
            <Configuration 
              config={systemConfig}
              onUpdateConfig={handleUpdateConfig}
              onRestoreBackup={handleRestoreBackup}
              onExportFullDatabase={handleExportFullDatabase}
              logAction={logAction}
            />
          )}
        </div>

      </main>

    </div>
  );
}
