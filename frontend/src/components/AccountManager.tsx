import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, Plus, Trash2, Check, X } from 'lucide-react'
import {
  getStoredAccounts,
  saveAccount,
  deleteAccount,
  getActiveAccountId,
  setActiveAccountId,
  type AWSAccount,
} from '@/api/api'
import { Card } from './ui/Card'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/utils/cn'

export function AccountManager() {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [accounts, setAccounts] = useState<AWSAccount[]>([])
  const [activeAccountId, setActiveAccountIdState] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [formData, setFormData] = useState<Partial<AWSAccount>>({
    name: '',
    accessKeyId: '',
    secretAccessKey: '',
    region: 'us-east-1',
  })

  useEffect(() => {
    if (!isInitialized) {
      initializeDefaultAccounts()
      loadAccounts()
      setIsInitialized(true)
    }
  }, [isInitialized])

  const initializeDefaultAccounts = () => {
    const stored = getStoredAccounts()
    
    // Contas padrão pré-configuradas
    const defaultAccounts: AWSAccount[] = [
      {
        id: 'at-hand-lab-interno',
        name: 'At Hand Lab - Interno',
        accessKeyId: '', // Preencher com as credenciais
        secretAccessKey: '', // Preencher com as credenciais
        region: 'us-east-1',
      },
      {
        id: 'eletricavisao',
        name: 'EletricaVisao',
        accessKeyId: '', // Preencher com as credenciais
        secretAccessKey: '', // Preencher com as credenciais
        region: 'us-east-1',
      },
      {
        id: 'athand',
        name: 'Athand',
        accessKeyId: '', // Preencher com as credenciais
        secretAccessKey: '', // Preencher com as credenciais
        region: 'us-east-1',
      },
    ]

    // Adiciona apenas contas que não existem ainda
    defaultAccounts.forEach((defaultAccount) => {
      const exists = stored.some((a) => a.id === defaultAccount.id)
      if (!exists) {
        saveAccount(defaultAccount)
      }
    })

    // Se não houver conta ativa, define a primeira como padrão
    if (!getActiveAccountId() && defaultAccounts.length > 0) {
      setActiveAccountId(defaultAccounts[0].id)
    }
  }

  const loadAccounts = () => {
    const stored = getStoredAccounts()
    setAccounts(stored)
    setActiveAccountIdState(getActiveAccountId())
  }

  const handleSave = () => {
    if (!formData.name || !formData.region) {
      alert(t('account.manager.account.name') + ' e ' + t('account.manager.region') + ' são obrigatórios')
      return
    }

    const account: AWSAccount = {
      id: formData.id || `account-${Date.now()}`,
      name: formData.name,
      accessKeyId: formData.accessKeyId || '',
      secretAccessKey: formData.secretAccessKey || '',
      region: formData.region,
    }

    saveAccount(account)
    loadAccounts()
    setIsAdding(false)
    setFormData({
      name: '',
      accessKeyId: '',
      secretAccessKey: '',
      region: 'us-east-1',
    })
  }

  const handleDelete = (accountId: string) => {
    if (confirm(t('account.manager.delete.confirm'))) {
      deleteAccount(accountId)
      loadAccounts()
    }
  }

  const handleSetActive = (accountId: string) => {
    setActiveAccountId(accountId)
    setActiveAccountIdState(accountId)
    window.location.reload() // Recarrega para aplicar as novas credenciais
  }

  const activeAccount = accounts.find((a) => a.id === activeAccountId)

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
      >
        <Settings className="w-4 h-4" />
        <span className="text-sm max-w-[200px] truncate">
          {activeAccount ? activeAccount.name : t('navbar.no.active.account')}
        </span>
      </button>

      {isOpen && (
        <AnimatePresence>
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[99]"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 flex items-start justify-center z-[100] p-4 pt-20 pointer-events-none"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full max-w-2xl max-h-[90vh]">
                <Card className="w-full max-h-[80vh] overflow-y-auto pointer-events-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">{t('account.manager.title')}</h2>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {!isAdding ? (
                  <div className="space-y-4">
                    <button
                      onClick={() => {
                        setFormData({
                          name: '',
                          accessKeyId: '',
                          secretAccessKey: '',
                          region: 'us-east-1',
                        })
                        setIsAdding(true)
                      }}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue border border-neon-blue/50 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      <span>{t('account.manager.add.new')}</span>
                    </button>

                    {accounts.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">
                        {t('account.manager.no.accounts')}
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {accounts.map((account) => {
                          const hasCredentials = account.accessKeyId && account.secretAccessKey
                          return (
                            <div
                              key={account.id}
                              className={cn(
                                'p-4 rounded-lg border transition-colors',
                                activeAccountId === account.id
                                  ? 'bg-neon-blue/20 border-neon-blue/50'
                                  : 'bg-white/5 border-dark-border hover:bg-white/10',
                                !hasCredentials && 'opacity-60'
                              )}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <h3 className="font-bold text-white">{account.name}</h3>
                                    {activeAccountId === account.id && (
                                      <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400 border border-green-500/50">
                                        {t('account.manager.active')}
                                      </span>
                                    )}
                                    {!hasCredentials && (
                                      <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/50">
                                        {t('account.manager.no.credentials')}
                                      </span>
                                    )}
                                  </div>
                                  {hasCredentials ? (
                                    <p className="text-sm text-gray-400">
                                      {account.accessKeyId?.substring(0, 12) || ''}... • {account.region}
                                    </p>
                                  ) : (
                                    <p className="text-sm text-yellow-400">
                                      {t('account.manager.click.to.edit')}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center space-x-2">
                                  {activeAccountId !== account.id && hasCredentials && (
                                    <button
                                    onClick={() => handleSetActive(account.id)}
                                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                    title={t('account.manager.activate')}
                                  >
                                    <Check className="w-4 h-4 text-green-400" />
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setFormData(account)
                                    setIsAdding(true)
                                  }}
                                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                  title={t('account.manager.edit')}
                                >
                                  <Settings className="w-4 h-4 text-blue-400" />
                                </button>
                                <button
                                  onClick={() => handleDelete(account.id)}
                                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 transition-colors"
                                  title={t('account.manager.delete')}
                                >
                                    <Trash2 className="w-4 h-4 text-red-400" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.id && (
                      <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                        <p className="text-sm text-blue-400">
                          {t('account.manager.edit.message')}
                        </p>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">{t('account.manager.account.name')}</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ex: Conta Produção"
                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-dark-border text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">{t('account.manager.access.key.id')}</label>
                      <input
                        type="text"
                        value={formData.accessKeyId}
                        onChange={(e) => setFormData({ ...formData, accessKeyId: e.target.value })}
                        placeholder="AKIA..."
                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-dark-border text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">{t('account.manager.secret.access.key')}</label>
                      <input
                        type="password"
                        value={formData.secretAccessKey}
                        onChange={(e) =>
                          setFormData({ ...formData, secretAccessKey: e.target.value })
                        }
                        placeholder="••••••••"
                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-dark-border text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">{t('account.manager.region')}</label>
                      <input
                        type="text"
                        value={formData.region}
                        onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                        placeholder="us-east-1"
                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-dark-border text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue"
                      />
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={handleSave}
                        className="flex-1 px-4 py-2 rounded-lg bg-neon-blue hover:bg-neon-blue/80 text-white transition-colors"
                      >
                        {t('account.manager.save')}
                      </button>
                      <button
                        onClick={() => {
                          setIsAdding(false)
                          setFormData({
                            name: '',
                            accessKeyId: '',
                            secretAccessKey: '',
                            region: 'us-east-1',
                          })
                        }}
                        className="flex-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                      >
                        {t('account.manager.cancel')}
                      </button>
                    </div>
                  </div>
                )}
                </Card>
              </div>
            </motion.div>
          </>
        </AnimatePresence>
      )}
    </>
  )
}

