import { motion } from 'framer-motion'
import { Boxes, Database, FileText, Activity } from 'lucide-react'
import { useApplications } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { CostMetrics } from '@/components/CostMetrics'
import { AlertCard } from '@/components/AlertCard'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '@/contexts/LanguageContext'

export function Dashboard() {
  const { data, isLoading } = useApplications()
  const navigate = useNavigate()
  const { t } = useLanguage()

  const stats = [
    {
      label: t('dashboard.total.applications'),
      value: data?.applications?.length || 0,
      icon: Boxes,
      color: 'from-neon-blue to-cyan-500',
      onClick: () => navigate('/applications'),
    },
    {
      label: t('dashboard.active.applications'),
      value: data?.applications?.filter((app) => app.status === 'ACTIVE').length || 0,
      icon: Activity,
      color: 'from-green-500 to-emerald-500',
    },
    {
      label: t('dashboard.total.indexes'),
      value: 0,
      icon: Database,
      color: 'from-purple-500 to-pink-500',
    },
    {
      label: t('dashboard.data.sources'),
      value: 0,
      icon: FileText,
      color: 'from-orange-500 to-red-500',
    },
  ]

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-white mb-2">{t('dashboard.title')}</h1>
        <p className="text-gray-400">{t('dashboard.subtitle')}</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card
                hover
                onClick={stat.onClick}
                className="relative overflow-hidden group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-2">{stat.label}</p>
                    {isLoading ? (
                      <Skeleton className="h-8 w-20" />
                    ) : (
                      <p className="text-3xl font-bold text-white">{stat.value}</p>
                    )}
                  </div>
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center opacity-20 group-hover:opacity-100 transition-opacity`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Cost Metrics Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
        className="mb-8"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">{t('cost.title')}</h2>
          <p className="text-gray-400">{t('cost.usage')} e {t('cost.current')}</p>
        </div>
        <CostMetrics />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
        className="mb-8"
      >
        <AlertCard />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
      >
        <Card>
          <h2 className="text-xl font-bold text-white mb-4">{t('dashboard.recent.applications')}</h2>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <div className="space-y-4">
              {data?.applications?.slice(0, 5).map((app) => (
                <div
                  key={app.applicationId}
                  className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  onClick={() => navigate(`/applications/${app.applicationId}`)}
                >
                  <div>
                    <p className="font-medium text-white">{app.displayName}</p>
                    <p className="text-sm text-gray-400">{app.applicationId}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs ${
                    app.status === 'ACTIVE' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}

