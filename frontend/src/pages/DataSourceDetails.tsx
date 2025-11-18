import { motion } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDataSource, useApplication, useIndex, useSyncJobs } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Skeleton } from '@/components/ui/Skeleton'
import { ArrowLeft, Activity, ExternalLink } from 'lucide-react'

export function DataSourceDetails() {
  const { id, indexId, dataSourceId } = useParams<{
    id: string
    indexId: string
    dataSourceId: string
  }>()
  const navigate = useNavigate()
  const { data: dataSource, isLoading: dsLoading } = useDataSource(id!, indexId!, dataSourceId!)
  const { data: application } = useApplication(id!)
  const { data: index } = useIndex(id!, indexId!)
  const { data: syncJobs } = useSyncJobs(id!, indexId!, dataSourceId!)

  if (dsLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!dataSource) {
    return (
      <div className="p-8">
        <Card className="border-red-500/50">
          <p className="text-red-400">Data source not found</p>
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
          onClick={() => navigate(`/applications/${id}/indexes/${indexId}/data-sources`)}
          className="flex items-center text-gray-400 hover:text-neon-blue mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Data Sources
        </button>
        <Breadcrumb
          items={[
            { label: 'Applications', to: '/applications' },
            { label: application?.displayName || 'Application', to: `/applications/${id}` },
            { label: 'Indexes', to: `/applications/${id}/indexes` },
            { label: index?.displayName || 'Index', to: `/applications/${id}/indexes/${indexId}` },
            {
              label: 'Data Sources',
              to: `/applications/${id}/indexes/${indexId}/data-sources`,
            },
            { label: dataSource.displayName },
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
                <h1 className="text-3xl font-bold text-white mb-2">{dataSource.displayName}</h1>
                <p className="text-sm text-gray-400 font-mono">{dataSource.dataSourceId}</p>
              </div>
              <Badge status={dataSource.status} />
            </div>

            {dataSource.description && (
              <div className="mb-6">
                <p className="text-gray-400">{dataSource.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-400 mb-1">Status</p>
                <Badge status={dataSource.status} />
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Type</p>
                <p className="text-white">{dataSource.type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Created At</p>
                <p className="text-white">{new Date(dataSource.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Updated At</p>
                <p className="text-white">{new Date(dataSource.updatedAt).toLocaleString()}</p>
              </div>
            </div>

            {dataSource.configuration && (
              <div className="pt-6 border-t border-dark-border">
                <h3 className="text-lg font-bold text-white mb-4">Configuration</h3>
                <pre className="text-xs text-gray-400 bg-black/20 p-4 rounded-lg overflow-auto">
                  {JSON.stringify(dataSource.configuration, null, 2)}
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
            <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                to={`/applications/${id}/indexes/${indexId}/data-sources/${dataSourceId}/sync-jobs`}
                className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
              >
                <div className="flex items-center">
                  <Activity className="w-5 h-5 mr-3 text-neon-blue" />
                  <span className="text-white">Sync Jobs</span>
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
            <h2 className="text-xl font-bold text-white">Recent Sync Jobs</h2>
            <Link
              to={`/applications/${id}/indexes/${indexId}/data-sources/${dataSourceId}/sync-jobs`}
              className="text-sm text-neon-blue hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {syncJobs?.history?.slice(0, 5).map((job) => (
              <Link
                key={job.executionId}
                to={`/sync-jobs/${job.executionId}?application_id=${id}&index_id=${indexId}&data_source_id=${dataSourceId}`}
                className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
              >
                <div>
                  <p className="font-medium text-white">
                    {new Date(job.startTime).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-400 font-mono">{job.executionId}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge status={job.status} />
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-neon-blue" />
                </div>
              </Link>
            ))}
            {syncJobs?.history?.length === 0 && (
              <p className="text-gray-400 text-center py-8">No sync jobs found</p>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

