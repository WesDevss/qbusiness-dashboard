import { useQuery } from '@tanstack/react-query'
import api from './api'

export interface Application {
  displayName: string
  applicationId: string
  createdAt: string
  updatedAt: string
  status: string
  identityType: string
  applicationArn?: string
  roleArn?: string
  error?: Record<string, unknown>
  attachmentsConfiguration?: Record<string, unknown>
  qAppsConfiguration?: Record<string, unknown>
  personalizationConfiguration?: Record<string, unknown>
  autoSubscriptionConfiguration?: Record<string, unknown>
}

export interface Index {
  displayName: string
  indexId: string
  createdAt: string
  updatedAt: string
  status: string
  type?: string
  capacityConfiguration?: Record<string, unknown>
  documentAttributeConfigurations?: Array<Record<string, unknown>>
  indexStatistics?: Record<string, unknown>
}

export interface DataSource {
  displayName: string
  dataSourceId: string
  type: string
  createdAt: string
  updatedAt: string
  status: string
  description?: string
  configuration?: Record<string, unknown>
  roleArn?: string
  syncSchedule?: string
  error?: Record<string, unknown>
  mediaExtractionConfiguration?: Record<string, unknown>
}

export interface SyncJob {
  executionId: string
  startTime: string
  endTime?: string
  status: string
  error?: Record<string, unknown>
  metrics?: {
    documentsAdded?: string
    documentsModified?: string
    documentsDeleted?: string
    documentsFailed?: string
    documentsScanned?: string
  }
}

export interface ApplicationsResponse {
  applications: Application[]
}

export interface IndicesResponse {
  indices: Index[]
}

export interface DataSourcesResponse {
  dataSources: DataSource[]
}

export interface SyncJobsResponse {
  history: SyncJob[]
}

export const useApplications = () => {
  return useQuery<ApplicationsResponse>({
    queryKey: ['applications'],
    queryFn: async () => {
      const { data } = await api.get<ApplicationsResponse>('/applications')
      return data
    },
  })
}

export const useApplication = (id: string) => {
  return useQuery<Application>({
    queryKey: ['applications', id],
    queryFn: async () => {
      const { data } = await api.get<Application>(`/applications/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export const useIndices = (applicationId: string) => {
  return useQuery<IndicesResponse>({
    queryKey: ['indices', applicationId],
    queryFn: async () => {
      const { data } = await api.get<IndicesResponse>('/indexes', {
        params: { application_id: applicationId },
      })
      return data
    },
    enabled: !!applicationId,
  })
}

export const useIndex = (applicationId: string, indexId: string) => {
  return useQuery<Index>({
    queryKey: ['indices', applicationId, indexId],
    queryFn: async () => {
      const { data } = await api.get<Index>(`/indexes/${indexId}`, {
        params: { application_id: applicationId },
      })
      return data
    },
    enabled: !!applicationId && !!indexId,
  })
}

export const useDataSources = (applicationId: string, indexId: string) => {
  return useQuery<DataSourcesResponse>({
    queryKey: ['data-sources', applicationId, indexId],
    queryFn: async () => {
      const { data } = await api.get<DataSourcesResponse>('/data-sources', {
        params: {
          application_id: applicationId,
          index_id: indexId,
        },
      })
      return data
    },
    enabled: !!applicationId && !!indexId,
  })
}

export const useDataSource = (
  applicationId: string,
  indexId: string,
  dataSourceId: string
) => {
  return useQuery<DataSource>({
    queryKey: ['data-sources', applicationId, indexId, dataSourceId],
    queryFn: async () => {
      const { data } = await api.get<DataSource>(
        `/data-sources/${dataSourceId}`,
        {
          params: {
            application_id: applicationId,
            index_id: indexId,
          },
        }
      )
      return data
    },
    enabled: !!applicationId && !!indexId && !!dataSourceId,
  })
}

export const useSyncJobs = (
  applicationId: string,
  indexId: string,
  dataSourceId: string
) => {
  return useQuery<SyncJobsResponse>({
    queryKey: ['sync-jobs', applicationId, indexId, dataSourceId],
    queryFn: async () => {
      const { data } = await api.get<SyncJobsResponse>(
        `/data-sources/${dataSourceId}/sync-jobs`,
        {
          params: {
            application_id: applicationId,
            index_id: indexId,
          },
        }
      )
      return data
    },
    enabled: !!applicationId && !!indexId && !!dataSourceId,
  })
}

export const useSyncJob = (
  applicationId: string,
  indexId: string,
  dataSourceId: string,
  syncJobId: string
) => {
  return useQuery<{ syncJob: SyncJob }>({
    queryKey: ['sync-jobs', applicationId, indexId, dataSourceId, syncJobId],
    queryFn: async () => {
      const { data } = await api.get<{ syncJob: SyncJob }>(
        `/sync-jobs/${syncJobId}`,
        {
          params: {
            application_id: applicationId,
            index_id: indexId,
            data_source_id: dataSourceId,
          },
        }
      )
      return data
    },
    enabled: !!applicationId && !!indexId && !!dataSourceId && !!syncJobId,
  })
}

export const useHealth = () => {
  return useQuery<{ status: string; aws_connection: string }>({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await api.get('/health')
      return data
    },
    refetchInterval: 30000,
  })
}

export interface CostData {
  total_cost: number
  currency: string
  period: {
    start: string
    end: string
    days: number
  }
  daily_costs: Array<{
    date: string
    cost: number
  }>
  note?: string
  error?: boolean
  error_code?: string
}

export interface CostForecast {
  forecast_total: number
  currency: string
  period: {
    start: string
    end: string
    days: number
  }
  daily_forecast: Array<{
    date: string
    forecast: number
  }>
  note?: string
  error?: boolean
  error_code?: string
}

export interface UsageMetrics {
  total_applications: number
  active_applications: number
  total_indexes: number
  total_data_sources: number
  total_documents: number
  license_type?: string
  period_days: number
}

export interface AlertsResponse {
  generated_at: string
  thresholds: {
    daily_usd: number
    monthly_usd: number
    forecast_days: number
  }
  sections: {
    daily_cost: {
      status: 'ok' | 'alert' | string
      total: number
      currency: string
      data: CostData
    }
    monthly_cost: {
      status: 'ok' | 'alert' | string
      total: number
      currency: string
      data: CostData
    }
    forecast: {
      status: 'ok' | 'alert' | string
      forecast_total: number
      currency: string
      data: CostForecast
    }
  }
}

export const useCurrentCost = (days: number = 7) => {
  return useQuery<CostData>({
    queryKey: ['costs', 'current', days],
    queryFn: async () => {
      const { data } = await api.get<CostData>('/costs/current', {
        params: { days },
      })
      return data
    },
    refetchInterval: 300000, // 5 minutos
  })
}

export const useCostForecast = (days: number = 30) => {
  return useQuery<CostForecast>({
    queryKey: ['costs', 'forecast', days],
    queryFn: async () => {
      const { data } = await api.get<CostForecast>('/costs/forecast', {
        params: { days },
      })
      return data
    },
    refetchInterval: 300000, // 5 minutos
  })
}

export const useUsageMetrics = (days: number = 7) => {
  return useQuery<UsageMetrics>({
    queryKey: ['costs', 'usage', days],
    queryFn: async () => {
      const { data } = await api.get<UsageMetrics>('/costs/usage', {
        params: { days },
      })
      return data
    },
    refetchInterval: 60000, // 1 minuto
  })
}

export const useAlerts = () => {
  return useQuery<AlertsResponse>({
    queryKey: ['alerts-status'],
    queryFn: async () => {
      const { data } = await api.get<AlertsResponse>('/alerts/status')
      return data
    },
    refetchInterval: 60000,
  })
}

