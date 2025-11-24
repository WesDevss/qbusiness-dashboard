import { AlertTriangle, ShieldCheck } from 'lucide-react'
import { useAlerts } from '@/api/queries'
import { Card } from './ui/Card'
import { Skeleton } from './ui/Skeleton'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/utils/cn'

type AlertStatus = 'ok' | 'alert' | string

export function AlertCard() {
  const { t } = useLanguage()
  const { data, isLoading, error } = useAlerts()

  const formatCurrency = (value: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(value || 0)
  }

  if (isLoading) {
    return (
      <Card hover={false} className="border border-white/10">
        <p className="text-sm text-gray-400 mb-4">{t('alerts.title')}</p>
        <Skeleton className="h-24 w-full" />
      </Card>
    )
  }

  if (error || !data) {
    return (
      <Card hover={false} className="border border-red-500/40">
        <p className="text-sm text-red-300">{t('alerts.error')}</p>
      </Card>
    )
  }

  const items = [
    {
      key: 'daily',
      label: t('alerts.daily'),
      status: data.sections.daily_cost.status as AlertStatus,
      value: data.sections.daily_cost.total,
      currency: data.sections.daily_cost.currency,
      limit: data.thresholds.daily_usd,
    },
    {
      key: 'monthly',
      label: t('alerts.monthly'),
      status: data.sections.monthly_cost.status as AlertStatus,
      value: data.sections.monthly_cost.total,
      currency: data.sections.monthly_cost.currency,
      limit: data.thresholds.monthly_usd,
    },
    {
      key: 'forecast',
      label: t('alerts.forecast'),
      status: data.sections.forecast.status as AlertStatus,
      value: data.sections.forecast.forecast_total,
      currency: data.sections.forecast.currency,
      limit: data.thresholds.monthly_usd,
    },
  ]

  const hasAlert = items.some((item) => item.status === 'alert')

  const StatusBadge = ({ status }: { status: AlertStatus }) => (
    <span
      className={cn(
        'px-3 py-1 rounded-full text-xs font-semibold',
        status === 'alert'
          ? 'bg-red-500/20 text-red-300 border border-red-500/40'
          : 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
      )}
    >
      {status === 'alert' ? t('alerts.status.alert') : t('alerts.status.ok')}
    </span>
  )

  return (
    <Card
      hover={false}
      className={cn(
        'border',
        hasAlert ? 'border-red-500/40' : 'border-emerald-500/30'
      )}
    >
      <div className="flex items-center gap-3 mb-4">
        {hasAlert ? (
          <AlertTriangle className="w-6 h-6 text-red-400" />
        ) : (
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
        )}
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400">
            {t('alerts.subtitle')}
          </p>
          <h2 className="text-xl font-semibold text-white">{t('alerts.title')}</h2>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.key}
            className="flex items-start justify-between border-t border-white/5 pt-3 first:border-t-0 first:pt-0"
          >
            <div>
              <p className="text-sm text-gray-300">{item.label}</p>
              <p className="text-lg font-semibold text-white">
                {formatCurrency(item.value, item.currency)}
              </p>
              <p className="text-xs text-gray-500">
                {t('alerts.limit')}: {formatCurrency(item.limit)}
              </p>
            </div>
            <StatusBadge status={item.status} />
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500 mt-4">
        {t('alerts.generated')}{' '}
        {new Date(data.generated_at).toLocaleString()}
      </p>
    </Card>
  )
}

