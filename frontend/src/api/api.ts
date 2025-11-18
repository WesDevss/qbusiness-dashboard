import axios from 'axios'

// Usa variável de ambiente em produção, localhost em desenvolvimento
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export interface AWSAccount {
  id: string
  name: string
  accessKeyId: string
  secretAccessKey: string
  region: string
}

// Storage para contas AWS
const ACCOUNTS_STORAGE_KEY = 'aws_accounts'
const ACTIVE_ACCOUNT_KEY = 'active_aws_account'

export const getStoredAccounts = (): AWSAccount[] => {
  try {
    const stored = localStorage.getItem(ACCOUNTS_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export const saveAccount = (account: AWSAccount): void => {
  const accounts = getStoredAccounts()
  const existingIndex = accounts.findIndex((a) => a.id === account.id)
  if (existingIndex >= 0) {
    accounts[existingIndex] = account
  } else {
    accounts.push(account)
  }
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts))
}

export const deleteAccount = (accountId: string): void => {
  const accounts = getStoredAccounts().filter((a) => a.id !== accountId)
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts))
  if (getActiveAccountId() === accountId) {
    localStorage.removeItem(ACTIVE_ACCOUNT_KEY)
  }
}

export const getActiveAccountId = (): string | null => {
  return localStorage.getItem(ACTIVE_ACCOUNT_KEY)
}

export const setActiveAccountId = (accountId: string | null): void => {
  if (accountId) {
    localStorage.setItem(ACTIVE_ACCOUNT_KEY, accountId)
  } else {
    localStorage.removeItem(ACTIVE_ACCOUNT_KEY)
  }
}

export const getActiveAccount = (): AWSAccount | null => {
  const accountId = getActiveAccountId()
  if (!accountId) return null
  return getStoredAccounts().find((a) => a.id === accountId) || null
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para adicionar headers de credenciais AWS quando uma conta estiver ativa
api.interceptors.request.use((config) => {
  const activeAccount = getActiveAccount()
  if (activeAccount) {
    config.headers['X-AWS-Access-Key-Id'] = activeAccount.accessKeyId
    config.headers['X-AWS-Secret-Access-Key'] = activeAccount.secretAccessKey
    config.headers['X-AWS-Region'] = activeAccount.region
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.detail) {
      return Promise.reject(new Error(error.response.data.detail))
    }
    return Promise.reject(error)
  }
)

export default api

