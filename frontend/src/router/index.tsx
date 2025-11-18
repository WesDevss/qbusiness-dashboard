import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { Applications } from '@/pages/Applications'
import { ApplicationDetails } from '@/pages/ApplicationDetails'
import { Indexes } from '@/pages/Indexes'
import { IndexDetails } from '@/pages/IndexDetails'
import { DataSources } from '@/pages/DataSources'
import { DataSourceDetails } from '@/pages/DataSourceDetails'
import { SyncJobs } from '@/pages/SyncJobs'
import { SyncJobDetails } from '@/pages/SyncJobDetails'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'applications',
        element: <Applications />,
      },
      {
        path: 'applications/:id',
        element: <ApplicationDetails />,
      },
      {
        path: 'applications/:id/indexes',
        element: <Indexes />,
      },
      {
        path: 'applications/:id/indexes/:indexId',
        element: <IndexDetails />,
      },
      {
        path: 'applications/:id/indexes/:indexId/data-sources',
        element: <DataSources />,
      },
      {
        path: 'applications/:id/indexes/:indexId/data-sources/:dataSourceId',
        element: <DataSourceDetails />,
      },
      {
        path: 'applications/:id/indexes/:indexId/data-sources/:dataSourceId/sync-jobs',
        element: <SyncJobs />,
      },
      {
        path: 'sync-jobs/:executionId',
        element: <SyncJobDetails />,
      },
    ],
  },
])

