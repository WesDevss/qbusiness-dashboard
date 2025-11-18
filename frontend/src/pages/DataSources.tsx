import { motion } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDataSources, useApplication, useIndex } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Skeleton } from '@/components/ui/Skeleton'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ArrowLeft, ExternalLink } from 'lucide-react'

export function DataSources() {
  const { id, indexId } = useParams<{ id: string; indexId: string }>()
  const navigate = useNavigate()
  const { data: dataSources, isLoading } = useDataSources(id!, indexId!)
  const { data: application } = useApplication(id!)
  const { data: index } = useIndex(id!, indexId!)

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <button
          onClick={() => navigate(`/applications/${id}/indexes/${indexId}`)}
          className="flex items-center text-gray-400 hover:text-neon-blue mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Index
        </button>
        <Breadcrumb
          items={[
            { label: 'Applications', to: '/applications' },
            { label: application?.displayName || 'Application', to: `/applications/${id}` },
            { label: 'Indexes', to: `/applications/${id}/indexes` },
            { label: index?.displayName || 'Index', to: `/applications/${id}/indexes/${indexId}` },
            { label: 'Data Sources' },
          ]}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <h1 className="text-2xl font-bold text-white mb-6">Data Sources</h1>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dataSources?.dataSources?.map((ds) => (
                  <TableRow
                    key={ds.dataSourceId}
                    onClick={() => navigate(`/applications/${id}/indexes/${indexId}/data-sources/${ds.dataSourceId}`)}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium text-white">{ds.displayName}</p>
                        {ds.description && (
                          <p className="text-xs text-gray-400">{ds.description}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs text-gray-400 font-mono">{ds.dataSourceId}</p>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-400">{ds.type}</span>
                    </TableCell>
                    <TableCell>
                      <Badge status={ds.status} />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-400">
                        {new Date(ds.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/applications/${id}/indexes/${indexId}/data-sources/${ds.dataSourceId}`}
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
          {!isLoading && dataSources?.dataSources?.length === 0 && (
            <p className="text-gray-400 text-center py-8">No data sources found</p>
          )}
        </Card>
      </motion.div>
    </div>
  )
}

