import { motion } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useSyncJobs, useApplication, useIndex, useDataSource } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Skeleton } from '@/components/ui/Skeleton'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ArrowLeft, ExternalLink, Calendar } from 'lucide-react'

export function SyncJobs() {
  const { id, indexId, dataSourceId } = useParams<{
    id: string
    indexId: string
    dataSourceId: string
  }>()
  const navigate = useNavigate()
  const { data: syncJobs, isLoading } = useSyncJobs(id!, indexId!, dataSourceId!)
  const { data: application } = useApplication(id!)
  const { data: index } = useIndex(id!, indexId!)
  const { data: dataSource } = useDataSource(id!, indexId!, dataSourceId!)

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <button
          onClick={() => navigate(`/applications/${id}/indexes/${indexId}/data-sources/${dataSourceId}`)}
          className="flex items-center text-gray-400 hover:text-neon-blue mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Data Source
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
            {
              label: dataSource?.displayName || 'Data Source',
              to: `/applications/${id}/indexes/${indexId}/data-sources/${dataSourceId}`,
            },
            { label: 'Sync Jobs' },
          ]}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <h1 className="text-2xl font-bold text-white mb-6">Sync Jobs</h1>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Execution ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>End Time</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {syncJobs?.history?.map((job) => (
                  <TableRow
                    key={job.executionId}
                    onClick={() =>
                      navigate(
                        `/sync-jobs/${job.executionId}?application_id=${id}&index_id=${indexId}&data_source_id=${dataSourceId}`
                      )
                    }
                  >
                    <TableCell>
                      <p className="text-xs text-gray-400 font-mono">{job.executionId}</p>
                    </TableCell>
                    <TableCell>
                      <Badge status={job.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm text-gray-400">
                        <Calendar className="w-4 h-4 mr-2" />
                        {new Date(job.startTime).toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      {job.endTime ? (
                        <div className="flex items-center text-sm text-gray-400">
                          <Calendar className="w-4 h-4 mr-2" />
                          {new Date(job.endTime).toLocaleString()}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">N/A</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {job.metrics && (
                        <div className="text-sm">
                          <p className="text-white">
                            +{job.metrics.documentsAdded || 0} / ~
                            {job.metrics.documentsScanned || 0}
                          </p>
                          <p className="text-xs text-gray-400">
                            Failed: {job.metrics.documentsFailed || 0}
                          </p>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/sync-jobs/${job.executionId}?application_id=${id}&index_id=${indexId}&data_source_id=${dataSourceId}`}
                        className="text-neon-blue hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {!isLoading && syncJobs?.history?.length === 0 && (
            <p className="text-gray-400 text-center py-8">No sync jobs found</p>
          )}
        </Card>
      </motion.div>
    </div>
  )
}

