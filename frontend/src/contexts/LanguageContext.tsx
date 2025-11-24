import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Language = 'pt' | 'en'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const translations = {
  pt: {
    // Navbar
    'navbar.title': 'Amazon Q Business',
    'navbar.aws.connected': 'AWS Conectado',
    'navbar.aws.disconnected': 'AWS Desconectado',
    'navbar.no.active.account': 'Sem conta ativa',
    
    // Sidebar
    'sidebar.dashboard': 'Dashboard',
    'sidebar.applications': 'Aplicações',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.subtitle': 'Visão geral dos seus recursos do Amazon Q Business',
    'dashboard.total.applications': 'Total de Aplicações',
    'dashboard.active.applications': 'Aplicações Ativas',
    'dashboard.total.indexes': 'Total de Índices',
    'dashboard.data.sources': 'Fontes de Dados',
    'dashboard.recent.applications': 'Aplicações Recentes',
    
    // Applications
    'applications.title': 'Aplicações',
    'applications.subtitle': 'Gerencie suas aplicações do Amazon Q Business',
    'applications.view.details': 'Ver Detalhes',
    'applications.back': 'Voltar para Aplicações',
    
    // Application Details
    'application.details.back': 'Voltar para Aplicações',
    'application.details.quick.actions': 'Ações Rápidas',
    'application.details.view.indexes': 'Ver Índices',
    'application.details.indexes': 'Índices',
    'application.details.view.all': 'Ver Todos',
    'application.details.not.found': 'Aplicação não encontrada',
    'application.details.status': 'Status',
    'application.details.identity.type': 'Tipo de Identidade',
    'application.details.created.at': 'Criado em',
    'application.details.updated.at': 'Atualizado em',
    'application.details.role.arn': 'Role ARN',
    
    // Indexes
    'indexes.title': 'Índices',
    'indexes.back': 'Voltar para Aplicação',
    'indexes.name': 'Nome',
    'indexes.id': 'ID',
    'indexes.status': 'Status',
    'indexes.type': 'Tipo',
    'indexes.created': 'Criado',
    'indexes.actions': 'Ações',
    'indexes.not.found': 'Nenhum índice encontrado',
    
    // Index Details
    'index.details.back': 'Voltar para Índices',
    'index.details.statistics': 'Estatísticas',
    'index.details.documents': 'Documentos',
    'index.details.indexed.bytes': 'Bytes Indexados',
    'index.details.data.sources': 'Fontes de Dados',
    'index.details.not.found': 'Índice não encontrado',
    
    // Data Sources
    'data.sources.title': 'Fontes de Dados',
    'data.sources.back': 'Voltar para Índice',
    'data.sources.description': 'Descrição',
    'data.sources.not.found': 'Nenhuma fonte de dados encontrada',
    
    // Data Source Details
    'data.source.details.back': 'Voltar para Fontes de Dados',
    'data.source.details.configuration': 'Configuração',
    'data.source.details.recent.sync.jobs': 'Trabalhos de Sincronização Recentes',
    'data.source.details.not.found': 'Fonte de dados não encontrada',
    'data.source.details.sync.jobs': 'Trabalhos de Sincronização',
    
    // Sync Jobs
    'sync.jobs.title': 'Trabalhos de Sincronização',
    'sync.jobs.back': 'Voltar para Fonte de Dados',
    'sync.jobs.execution.id': 'ID de Execução',
    'sync.jobs.start.time': 'Hora de Início',
    'sync.jobs.end.time': 'Hora de Término',
    'sync.jobs.documents': 'Documentos',
    'sync.jobs.not.found': 'Nenhum trabalho de sincronização encontrado',
    
    // Sync Job Details
    'sync.job.details.title': 'Detalhes do Trabalho de Sincronização',
    'sync.job.details.back': 'Voltar para Trabalhos de Sincronização',
    'sync.job.details.duration': 'Duração',
    'sync.job.details.metrics': 'Métricas',
    'sync.job.details.added': 'Adicionados',
    'sync.job.details.modified': 'Modificados',
    'sync.job.details.deleted': 'Excluídos',
    'sync.job.details.failed': 'Falharam',
    'sync.job.details.scanned': 'Escaneados',
    'sync.job.details.error': 'Erro',
    'sync.job.details.information': 'Informações',
    'sync.job.details.application': 'Aplicação',
    'sync.job.details.index': 'Índice',
    'sync.job.details.data.source': 'Fonte de Dados',
    'sync.job.details.not.found': 'Trabalho de sincronização não encontrado',
    
    // Account Manager
    'account.manager.title': 'Gerenciar Contas AWS',
    'account.manager.add.new': 'Adicionar Nova Conta',
    'account.manager.no.accounts': 'Nenhuma conta configurada. Adicione uma conta para começar.',
    'account.manager.active': 'Ativa',
    'account.manager.no.credentials': 'Sem credenciais',
    'account.manager.click.to.edit': 'Clique no ícone de editar para adicionar credenciais',
    'account.manager.account.name': 'Nome da Conta',
    'account.manager.access.key.id': 'Access Key ID',
    'account.manager.secret.access.key': 'Secret Access Key',
    'account.manager.region': 'Região',
    'account.manager.save': 'Salvar',
    'account.manager.cancel': 'Cancelar',
    'account.manager.edit.message': 'Editando conta existente. Preencha apenas os campos que deseja atualizar.',
    'account.manager.delete.confirm': 'Tem certeza que deseja excluir esta conta?',
    'account.manager.activate': 'Ativar conta',
    'account.manager.edit': 'Editar conta',
    'account.manager.delete': 'Excluir conta',
    
    // Cost & Usage
    'cost.title': 'Custos e Uso',
    'cost.current': 'Custo Atual',
    'cost.forecast': 'Previsão',
    'cost.budget': 'Orçamento',
    'cost.usage': 'Uso',
    'cost.users': 'Usuários',
    'cost.license.type': 'Tipo de Licença',
    'cost.period': 'Período',
    'cost.daily': 'Diário',
    'cost.monthly': 'Mensal',
    'cost.yearly': 'Anual',
    'cost.applications': 'Aplicações',
    'cost.indexes': 'Índices',
    'cost.data.sources': 'Fontes de Dados',
    'cost.documents': 'Documentos',
    'cost.active': 'Ativas',
    'cost.total': 'Total',
    'cost.no.data': 'Sem dados disponíveis',
    'cost.no.permissions': 'Sem permissões para visualizar custos',

    // Alerts
    'alerts.title': 'Status dos Alertas',
    'alerts.subtitle': 'Monitoramento financeiro do Amazon Q',
    'alerts.daily': 'Custo diário',
    'alerts.monthly': 'Custo mensal',
    'alerts.forecast': 'Forecast',
    'alerts.status.ok': 'OK',
    'alerts.status.alert': 'ALERTA',
    'alerts.limit': 'Limite',
    'alerts.generated': 'Gerado em',
    'alerts.loading': 'Carregando alertas...',
    'alerts.error': 'Erro ao carregar alertas',
    
    // Common
    'common.loading': 'Carregando...',
    'common.error': 'Erro',
    'common.not.available': 'N/A',
  },
  en: {
    // Navbar
    'navbar.title': 'Amazon Q Business',
    'navbar.aws.connected': 'AWS Connected',
    'navbar.aws.disconnected': 'AWS Disconnected',
    'navbar.no.active.account': 'No active account',
    
    // Sidebar
    'sidebar.dashboard': 'Dashboard',
    'sidebar.applications': 'Applications',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.subtitle': 'Overview of your Amazon Q Business resources',
    'dashboard.total.applications': 'Total Applications',
    'dashboard.active.applications': 'Active Applications',
    'dashboard.total.indexes': 'Total Indexes',
    'dashboard.data.sources': 'Data Sources',
    'dashboard.recent.applications': 'Recent Applications',
    
    // Applications
    'applications.title': 'Applications',
    'applications.subtitle': 'Manage your Amazon Q Business applications',
    'applications.view.details': 'View Details',
    'applications.back': 'Back to Applications',
    
    // Application Details
    'application.details.back': 'Back to Applications',
    'application.details.quick.actions': 'Quick Actions',
    'application.details.view.indexes': 'View Indexes',
    'application.details.indexes': 'Indexes',
    'application.details.view.all': 'View All',
    'application.details.not.found': 'Application not found',
    'application.details.status': 'Status',
    'application.details.identity.type': 'Identity Type',
    'application.details.created.at': 'Created At',
    'application.details.updated.at': 'Updated At',
    'application.details.role.arn': 'Role ARN',
    
    // Indexes
    'indexes.title': 'Indexes',
    'indexes.back': 'Back to Application',
    'indexes.name': 'Name',
    'indexes.id': 'ID',
    'indexes.status': 'Status',
    'indexes.type': 'Type',
    'indexes.created': 'Created',
    'indexes.actions': 'Actions',
    'indexes.not.found': 'No indexes found',
    
    // Index Details
    'index.details.back': 'Back to Indexes',
    'index.details.statistics': 'Statistics',
    'index.details.documents': 'Documents',
    'index.details.indexed.bytes': 'Indexed Bytes',
    'index.details.data.sources': 'Data Sources',
    'index.details.not.found': 'Index not found',
    
    // Data Sources
    'data.sources.title': 'Data Sources',
    'data.sources.back': 'Back to Index',
    'data.sources.description': 'Description',
    'data.sources.not.found': 'No data sources found',
    
    // Data Source Details
    'data.source.details.back': 'Back to Data Sources',
    'data.source.details.configuration': 'Configuration',
    'data.source.details.recent.sync.jobs': 'Recent Sync Jobs',
    'data.source.details.not.found': 'Data source not found',
    'data.source.details.sync.jobs': 'Sync Jobs',
    
    // Sync Jobs
    'sync.jobs.title': 'Sync Jobs',
    'sync.jobs.back': 'Back to Data Source',
    'sync.jobs.execution.id': 'Execution ID',
    'sync.jobs.start.time': 'Start Time',
    'sync.jobs.end.time': 'End Time',
    'sync.jobs.documents': 'Documents',
    'sync.jobs.not.found': 'No sync jobs found',
    
    // Sync Job Details
    'sync.job.details.title': 'Sync Job Details',
    'sync.job.details.back': 'Back to Sync Jobs',
    'sync.job.details.duration': 'Duration',
    'sync.job.details.metrics': 'Metrics',
    'sync.job.details.added': 'Added',
    'sync.job.details.modified': 'Modified',
    'sync.job.details.deleted': 'Deleted',
    'sync.job.details.failed': 'Failed',
    'sync.job.details.scanned': 'Scanned',
    'sync.job.details.error': 'Error',
    'sync.job.details.information': 'Information',
    'sync.job.details.application': 'Application',
    'sync.job.details.index': 'Index',
    'sync.job.details.data.source': 'Data Source',
    'sync.job.details.not.found': 'Sync job not found',
    
    // Account Manager
    'account.manager.title': 'Manage AWS Accounts',
    'account.manager.add.new': 'Add New Account',
    'account.manager.no.accounts': 'No accounts configured. Add an account to get started.',
    'account.manager.active': 'Active',
    'account.manager.no.credentials': 'No credentials',
    'account.manager.click.to.edit': 'Click the edit icon to add credentials',
    'account.manager.account.name': 'Account Name',
    'account.manager.access.key.id': 'Access Key ID',
    'account.manager.secret.access.key': 'Secret Access Key',
    'account.manager.region': 'Region',
    'account.manager.save': 'Save',
    'account.manager.cancel': 'Cancel',
    'account.manager.edit.message': 'Editing existing account. Fill only the fields you want to update.',
    'account.manager.delete.confirm': 'Are you sure you want to delete this account?',
    'account.manager.activate': 'Activate account',
    'account.manager.edit': 'Edit account',
    'account.manager.delete': 'Delete account',
    
    // Cost & Usage
    'cost.title': 'Costs & Usage',
    'cost.current': 'Current Cost',
    'cost.forecast': 'Forecast',
    'cost.budget': 'Budget',
    'cost.usage': 'Usage',
    'cost.users': 'Users',
    'cost.license.type': 'License Type',
    'cost.period': 'Period',
    'cost.daily': 'Daily',
    'cost.monthly': 'Monthly',
    'cost.yearly': 'Yearly',
    'cost.applications': 'Applications',
    'cost.indexes': 'Indexes',
    'cost.data.sources': 'Data Sources',
    'cost.documents': 'Documents',
    'cost.active': 'Active',
    'cost.total': 'Total',
    'cost.no.data': 'No data available',
    'cost.no.permissions': 'No permissions to view costs',

    // Alerts
    'alerts.title': 'Alert Status',
    'alerts.subtitle': 'Amazon Q financial monitoring',
    'alerts.daily': 'Daily cost',
    'alerts.monthly': 'Monthly cost',
    'alerts.forecast': 'Forecast',
    'alerts.status.ok': 'OK',
    'alerts.status.alert': 'ALERT',
    'alerts.limit': 'Limit',
    'alerts.generated': 'Generated on',
    'alerts.loading': 'Loading alerts...',
    'alerts.error': 'Failed to load alerts',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.not.available': 'N/A',
  },
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language')
    return (saved as Language) || 'pt'
  })

  useEffect(() => {
    localStorage.setItem('language', language)
  }, [language])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
  }

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.pt] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}

