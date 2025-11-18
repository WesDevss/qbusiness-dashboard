import { motion } from 'framer-motion'
import { useApplications } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { useNavigate } from 'react-router-dom'
import { Calendar, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export function Applications() {
  const { data, isLoading, error } = useApplications()
  const navigate = useNavigate()
  const { t } = useLanguage()

  if (error) {
    return (
      <div className="p-8">
        <Card className="border-red-500/50">
          <p className="text-red-400">Error: {error.message}</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-white mb-2">{t('applications.title')}</h1>
        <p className="text-gray-400">{t('applications.subtitle')}</p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.applications?.map((app, index) => (
            <motion.div
              key={app.applicationId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card
                hover
                onClick={() => navigate(`/applications/${app.applicationId}`)}
                className="h-full flex flex-col"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{app.displayName}</h3>
                    <p className="text-xs text-gray-400 font-mono">{app.applicationId}</p>
                  </div>
                  <Badge status={app.status} />
                </div>

                <div className="space-y-2 mb-4 flex-1">
                  <div className="flex items-center text-sm text-gray-400">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Created: {new Date(app.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-400">
                    <span className="text-xs bg-white/5 px-2 py-1 rounded">
                      {app.identityType}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-dark-border">
                  <span className="text-sm text-gray-400">{t('applications.view.details')}</span>
                  <ArrowRight className="w-5 h-5 text-neon-blue" />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

