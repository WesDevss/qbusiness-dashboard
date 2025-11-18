import { motion } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useIndex, useApplication, useDataSources } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Skeleton } from '@/components/ui/Skeleton'
import { ArrowLeft, Database, FileText, ExternalLink } from 'lucide-react'

export function IndexDetails() {
  const { id, indexId } = useParams<{ id: string; indexId: string }>()
  const navigate = useNavigate()
  const { data: index, isLoading: indexLoading } = useIndex(id!, indexId!)
  const { data: application } = useApplication(id!)
  const { data: dataSources } = useDataSources(id!, indexId!)

  if (indexLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!index) {
    return (
      <div className="p-8">
        <Card className="border-red-500/50">
          <p className="text-red-400">Index not found</p>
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
          onClick={() => navigate(`/applications/${id}/indexes`)}
          className="flex items-center text-gray-400 hover:text-neon-blue mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Indexes
        </button>
        <Breadcrumb
          items={[
            { label: 'Applications', to: '/applications' },
            { label: application?.displayName || 'Application', to: `/applications/${id}` },
            { label: 'Indexes', to: `/applications/${id}/indexes` },
            { label: index.displayName },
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
                <h1 className="text-3xl font-bold text-white mb-2">{index.displayName}</h1>
                <p className="text-sm text-gray-400 font-mono">{index.indexId}</p>
              </div>
              <Badge status={index.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-400 mb-1">Status</p>
                <Badge status={index.status} />
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Type</p>
                <p className="text-white">{index.type || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Created At</p>
                <p className="text-white">{new Date(index.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Updated At</p>
                <p className="text-white">{new Date(index.updatedAt).toLocaleString()}</p>
              </div>
            </div>

            {index.indexStatistics && (
              <div className="pt-6 border-t border-dark-border">
                <h3 className="text-lg font-bold text-white mb-4">Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  {index.indexStatistics.textDocumentStatistics && (
                    <>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Documents</p>
                        <p className="text-2xl font-bold text-white">
                          {index.indexStatistics.textDocumentStatistics.indexedTextDocumentCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Indexed Bytes</p>
                        <p className="text-2xl font-bold text-white">
                          {(
                            Number(index.indexStatistics.textDocumentStatistics.indexedTextBytes) /
                            1024 /
                            1024
                          ).toFixed(2)}{' '}
                          MB
                        </p>
                      </div>
                    </>
                  )}
                </div>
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
                to={`/applications/${id}/indexes/${indexId}/data-sources`}
                className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
              >
                <div className="flex items-center">
                  <FileText className="w-5 h-5 mr-3 text-neon-blue" />
                  <span className="text-white">Data Sources</span>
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
            <h2 className="text-xl font-bold text-white">Data Sources</h2>
            <Link
              to={`/applications/${id}/indexes/${indexId}/data-sources`}
              className="text-sm text-neon-blue hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {dataSources?.dataSources?.slice(0, 5).map((ds) => (
              <Link
                key={ds.dataSourceId}
                to={`/applications/${id}/indexes/${indexId}/data-sources/${ds.dataSourceId}`}
                className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
              >
                <div>
                  <p className="font-medium text-white">{ds.displayName}</p>
                  <p className="text-sm text-gray-400 font-mono">{ds.dataSourceId}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge status={ds.status} />
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-neon-blue" />
                </div>
              </Link>
            ))}
            {dataSources?.dataSources?.length === 0 && (
              <p className="text-gray-400 text-center py-8">No data sources found</p>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

