import { motion } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useApplication, useIndices } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Skeleton } from '@/components/ui/Skeleton'
import { Calendar, Database, ArrowLeft, ExternalLink } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export function ApplicationDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { data: application, isLoading: appLoading } = useApplication(id!)
  const { data: indices, isLoading: indicesLoading } = useIndices(id!)

  if (appLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!application) {
    return (
      <div className="p-8">
        <Card className="border-red-500/50">
          <p className="text-red-400">{t('application.details.not.found')}</p>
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
        className="mb-6"
      >
        <button
          onClick={() => navigate('/applications')}
          className="flex items-center text-gray-400 hover:text-neon-blue mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('application.details.back')}
        </button>
        <Breadcrumb
          items={[
            { label: t('sidebar.applications'), to: '/applications' },
            { label: application.displayName },
          ]}
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="lg:col-span-2"
        >
          <Card>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">{application.displayName}</h1>
                <p className="text-sm text-gray-400 font-mono">{application.applicationId}</p>
              </div>
              <Badge status={application.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">{t('application.details.status')}</p>
                <Badge status={application.status} />
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">{t('application.details.identity.type')}</p>
                <p className="text-white">{application.identityType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">{t('application.details.created.at')}</p>
                <div className="flex items-center text-white">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(application.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">{t('application.details.updated.at')}</p>
                <div className="flex items-center text-white">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(application.updatedAt).toLocaleString()}
                </div>
              </div>
            </div>

            {application.roleArn && (
              <div className="mt-6 pt-6 border-t border-dark-border">
                <p className="text-sm text-gray-400 mb-1">{t('application.details.role.arn')}</p>
                <p className="text-sm text-white font-mono break-all">{application.roleArn}</p>
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card>
            <h2 className="text-xl font-bold text-white mb-4">{t('application.details.quick.actions')}</h2>
            <div className="space-y-3">
              <Link
                to={`/applications/${id}/indexes`}
                className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
              >
                <div className="flex items-center">
                  <Database className="w-5 h-5 mr-3 text-neon-blue" />
                  <span className="text-white">{t('application.details.view.indexes')}</span>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-neon-blue" />
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">{t('application.details.indexes')}</h2>
            <Link
              to={`/applications/${id}/indexes`}
              className="text-sm text-neon-blue hover:underline"
            >
              {t('application.details.view.all')}
            </Link>
          </div>
          {indicesLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <div className="space-y-4">
              {indices?.indices?.slice(0, 5).map((index) => (
                <Link
                  key={index.indexId}
                  to={`/applications/${id}/indexes/${index.indexId}`}
                  className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
                >
                  <div>
                    <p className="font-medium text-white">{index.displayName}</p>
                    <p className="text-sm text-gray-400 font-mono">{index.indexId}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge status={index.status} />
                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-neon-blue" />
                  </div>
                </Link>
              ))}
            {indices?.indices?.length === 0 && (
              <p className="text-gray-400 text-center py-8">{t('indexes.not.found')}</p>
            )}
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}

