import { motion } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useIndices, useApplication } from '@/api/queries'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Skeleton } from '@/components/ui/Skeleton'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ArrowLeft, ExternalLink } from 'lucide-react'

export function Indexes() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: indices, isLoading } = useIndices(id!)
  const { data: application } = useApplication(id!)

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <button
          onClick={() => navigate(`/applications/${id}`)}
          className="flex items-center text-gray-400 hover:text-neon-blue mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Application
        </button>
        <Breadcrumb
          items={[
            { label: 'Applications', to: '/applications' },
            { label: application?.displayName || 'Application', to: `/applications/${id}` },
            { label: 'Indexes' },
          ]}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <h1 className="text-2xl font-bold text-white mb-6">Indexes</h1>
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
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {indices?.indices?.map((index) => (
                  <TableRow
                    key={index.indexId}
                    onClick={() => navigate(`/applications/${id}/indexes/${index.indexId}`)}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium text-white">{index.displayName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs text-gray-400 font-mono">{index.indexId}</p>
                    </TableCell>
                    <TableCell>
                      <Badge status={index.status} />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-400">{index.type || 'N/A'}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-400">
                        {new Date(index.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/applications/${id}/indexes/${index.indexId}`}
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
          {!isLoading && indices?.indices?.length === 0 && (
            <p className="text-gray-400 text-center py-8">No indexes found</p>
          )}
        </Card>
      </motion.div>
    </div>
  )
}

