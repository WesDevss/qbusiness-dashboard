import { motion } from 'framer-motion'
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useSyncJob, useApplication, useIndex, useDataSource } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Skeleton } from '@/components/ui/Skeleton'
import { ArrowLeft, Calendar, FileText, CheckCircle, XCircle } from 'lucide-react'

export function SyncJobDetails() {
  const { executionId } = useParams<{ executionId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const applicationId = searchParams.get('application_id') || ''
  const indexId = searchParams.get('index_id') || ''
  const dataSourceId = searchParams.get('data_source_id') || ''

  const { data: syncJobData, isLoading } = useSyncJob(
    applicationId,
    indexId,
    dataSourceId,
    executionId!
  )
  const { data: application } = useApplication(applicationId)
  const { data: index } = useIndex(applicationId, indexId)
  const { data: dataSource } = useDataSource(applicationId, indexId, dataSourceId)

  const syncJob = syncJobData?.syncJob

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!syncJob) {
    return (
      <div className="p-8">
        <Card className="border-red-500/50">
          <p className="text-red-400">Sync job not found</p>
        </Card>
      </div>
    )
  }

  const duration = syncJob.endTime
    ? new Date(syncJob.endTime).getTime() - new Date(syncJob.startTime).getTime()
    : null

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <button
          onClick={() =>
            navigate(
              `/applications/${applicationId}/indexes/${indexId}/data-sources/${dataSourceId}/sync-jobs`
            )
          }
          className="flex items-center text-gray-400 hover:text-neon-blue mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Sync Jobs
        </button>
        <Breadcrumb
          items={[
            { label: 'Applications', to: '/applications' },
            {
              label: application?.displayName || 'Application',
              to: `/applications/${applicationId}`,
            },
            { label: 'Indexes', to: `/applications/${applicationId}/indexes` },
            {
              label: index?.displayName || 'Index',
              to: `/applications/${applicationId}/indexes/${indexId}`,
            },
            {
              label: 'Data Sources',
              to: `/applications/${applicationId}/indexes/${indexId}/data-sources`,
            },
            {
              label: dataSource?.displayName || 'Data Source',
              to: `/applications/${applicationId}/indexes/${indexId}/data-sources/${dataSourceId}`,
            },
            {
              label: 'Sync Jobs',
              to: `/applications/${applicationId}/indexes/${indexId}/data-sources/${dataSourceId}/sync-jobs`,
            },
            { label: 'Sync Job Details' },
          ]}
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="lg:col-span-2"
        >
          <Card>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Sync Job Details</h1>
                <p className="text-sm text-gray-400 font-mono">{syncJob.executionId}</p>
              </div>
              <Badge status={syncJob.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-400 mb-1">Status</p>
                <Badge status={syncJob.status} />
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Duration</p>
                <p className="text-white">
                  {duration ? `${Math.round(duration / 1000)}s` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Start Time</p>
                <div className="flex items-center text-white">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(syncJob.startTime).toLocaleString()}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">End Time</p>
                {syncJob.endTime ? (
                  <div className="flex items-center text-white">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(syncJob.endTime).toLocaleString()}
                  </div>
                ) : (
                  <p className="text-gray-500">N/A</p>
                )}
              </div>
            </div>

            {syncJob.metrics && (
              <div className="pt-6 border-t border-dark-border">
                <h3 className="text-lg font-bold text-white mb-4">Metrics</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center p-4 rounded-lg bg-white/5">
                    <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-white">
                      {syncJob.metrics.documentsAdded || 0}
                    </p>
                    <p className="text-xs text-gray-400">Added</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-white/5">
                    <FileText className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-white">
                      {syncJob.metrics.documentsModified || 0}
                    </p>
                    <p className="text-xs text-gray-400">Modified</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-white/5">
                    <XCircle className="w-6 h-6 text-red-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-white">
                      {syncJob.metrics.documentsDeleted || 0}
                    </p>
                    <p className="text-xs text-gray-400">Deleted</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-white/5">
                    <XCircle className="w-6 h-6 text-orange-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-white">
                      {syncJob.metrics.documentsFailed || 0}
                    </p>
                    <p className="text-xs text-gray-400">Failed</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-white/5">
                    <FileText className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-white">
                      {syncJob.metrics.documentsScanned || 0}
                    </p>
                    <p className="text-xs text-gray-400">Scanned</p>
                  </div>
                </div>
              </div>
            )}

            {syncJob.error && Object.keys(syncJob.error).length > 0 && (
              <div className="mt-6 pt-6 border-t border-dark-border">
                <h3 className="text-lg font-bold text-red-400 mb-4">Error</h3>
                <pre className="text-xs text-red-400 bg-red-500/10 p-4 rounded-lg overflow-auto">
                  {JSON.stringify(syncJob.error, null, 2)}
                </pre>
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
            <h2 className="text-xl font-bold text-white mb-4">Information</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Application</p>
                <Link
                  to={`/applications/${applicationId}`}
                  className="text-neon-blue hover:underline text-sm"
                >
                  {application?.displayName || applicationId}
                </Link>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Index</p>
                <Link
                  to={`/applications/${applicationId}/indexes/${indexId}`}
                  className="text-neon-blue hover:underline text-sm"
                >
                  {index?.displayName || indexId}
                </Link>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Data Source</p>
                <Link
                  to={`/applications/${applicationId}/indexes/${indexId}/data-sources/${dataSourceId}`}
                  className="text-neon-blue hover:underline text-sm"
                >
                  {dataSource?.displayName || dataSourceId}
                </Link>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

