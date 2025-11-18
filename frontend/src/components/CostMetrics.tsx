import { motion } from 'framer-motion'
import { DollarSign, TrendingUp, Users, FileText, Database, Boxes, Activity } from 'lucide-react'
import { useCurrentCost, useCostForecast, useUsageMetrics } from '@/api/queries'
import { Card } from './ui/Card'
import { Skeleton } from './ui/Skeleton'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/utils/cn'

export function CostMetrics() {
  const { t } = useLanguage()
  const { data: currentCost, isLoading: costLoading } = useCurrentCost(7)
  const { data: forecast, isLoading: forecastLoading } = useCostForecast(30)
  const { data: usage, isLoading: usageLoading } = useUsageMetrics(7)

  const formatCurrency = (value: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(value)
  }

  const costPercentage = forecast?.forecast_total
    ? Math.min((currentCost?.total_cost || 0) / (forecast?.forecast_total / 30 * 7) * 100, 100)
    : 0

  return (
    <div className="space-y-6">
      {/* Cost Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">{t('cost.current')}</p>
                {costLoading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <>
                    <p className="text-2xl font-bold text-white">
                      {currentCost?.total_cost
                        ? formatCurrency(currentCost.total_cost, currentCost.currency)
                        : '$0.00'}
                    </p>
                    {currentCost?.error && (
                      <p className="text-xs text-yellow-400 mt-1">
                        ⚠️ {currentCost.note || t('cost.no.permissions')}
                      </p>
                    )}
                  </>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {t('cost.period')}: {currentCost?.period.days || 7} {t('cost.daily')}
                </p>
              </div>
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center opacity-20 group-hover:opacity-100 transition-opacity">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">{t('cost.forecast')}</p>
                {forecastLoading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <>
                    <p className="text-2xl font-bold text-white">
                      {forecast?.forecast_total
                        ? formatCurrency(forecast.forecast_total, forecast.currency)
                        : '$0.00'}
                    </p>
                    {forecast?.error && (
                      <p className="text-xs text-yellow-400 mt-1">
                        ⚠️ {forecast.note || t('cost.no.permissions')}
                      </p>
                    )}
                  </>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {t('cost.period')}: {forecast?.period.days || 30} {t('cost.daily')}
                </p>
              </div>
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center opacity-20 group-hover:opacity-100 transition-opacity">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card className="relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">{t('cost.users')}</p>
                {usageLoading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <p className="text-2xl font-bold text-white">
                    {usage?.active_applications || 0}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {t('cost.active')} {t('cost.applications')}
                </p>
              </div>
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center opacity-20 group-hover:opacity-100 transition-opacity">
                <Users className="w-8 h-8 text-white" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card className="relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">{t('cost.license.type')}</p>
                {usageLoading ? (
                  <Skeleton className="h-6 w-20" />
                ) : (
                  <p className="text-lg font-bold text-white">
                    {usage?.license_type || 'STARTER'}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {t('cost.usage')}
                </p>
              </div>
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center opacity-20 group-hover:opacity-100 transition-opacity">
                <FileText className="w-8 h-8 text-white" />
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Usage Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Card>
          <h2 className="text-xl font-bold text-white mb-6">{t('cost.usage')}</h2>
          {usageLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-white/5 border border-dark-border">
                <div className="flex items-center space-x-3 mb-2">
                  <Boxes className="w-5 h-5 text-neon-blue" />
                  <p className="text-sm text-gray-400">{t('cost.applications')}</p>
                </div>
                <p className="text-2xl font-bold text-white">
                  {usage?.total_applications || 0}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {usage?.active_applications || 0} {t('cost.active')}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-white/5 border border-dark-border">
                <div className="flex items-center space-x-3 mb-2">
                  <Database className="w-5 h-5 text-purple-400" />
                  <p className="text-sm text-gray-400">{t('cost.indexes')}</p>
                </div>
                <p className="text-2xl font-bold text-white">
                  {usage?.total_indexes || 0}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-white/5 border border-dark-border">
                <div className="flex items-center space-x-3 mb-2">
                  <FileText className="w-5 h-5 text-orange-400" />
                  <p className="text-sm text-gray-400">{t('cost.data.sources')}</p>
                </div>
                <p className="text-2xl font-bold text-white">
                  {usage?.total_data_sources || 0}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-white/5 border border-dark-border">
                <div className="flex items-center space-x-3 mb-2">
                  <Activity className="w-5 h-5 text-green-400" />
                  <p className="text-sm text-gray-400">{t('cost.documents')}</p>
                </div>
                <p className="text-2xl font-bold text-white">
                  {usage?.total_documents?.toLocaleString() || 0}
                </p>
              </div>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Cost Progress */}
      {currentCost && forecast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <Card>
            <h2 className="text-xl font-bold text-white mb-4">{t('cost.budget')}</h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">{t('cost.current')}</span>
                  <span className="text-sm font-bold text-white">
                    {formatCurrency(currentCost.total_cost, currentCost.currency)} /{' '}
                    {formatCurrency((forecast.forecast_total / 30) * 7, forecast.currency)}
                  </span>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(costPercentage, 100)}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className={cn(
                      'h-full rounded-full',
                      costPercentage > 80
                        ? 'bg-gradient-to-r from-red-500 to-orange-500'
                        : costPercentage > 50
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                        : 'bg-gradient-to-r from-green-500 to-emerald-500'
                    )}
                  />
                </div>
              </div>
              {(currentCost?.note || currentCost?.error) && (
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                  <p className="text-xs text-yellow-400">
                    {currentCost.note || t('cost.no.permissions')}
                  </p>
                  {currentCost?.error_code && (
                    <p className="text-xs text-gray-400 mt-1">
                      Código de erro: {currentCost.error_code}
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  )
}

