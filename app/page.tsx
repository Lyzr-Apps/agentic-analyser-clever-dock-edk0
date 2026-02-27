'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  FiDatabase,
  FiBarChart2,
  FiActivity,
  FiSettings,
  FiLoader,
  FiCheck,
  FiInfo,
} from 'react-icons/fi'

import DashboardTab from './sections/DashboardTab'
import InsightsTab from './sections/InsightsTab'
import MonitoringTab from './sections/MonitoringTab'

// --- Agent IDs ---
const DATA_INSIGHTS_AGENT = '69a18a8171517abcd697bd8f'
const REPORT_GENERATOR_AGENT = '69a18a81c9b0fb4e32c2e73c'
const ANOMALY_MONITOR_AGENT = '69a18a812e6ac63de3876693'

// --- Theme Variables ---
const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '220 15% 97%',
  '--foreground': '220 20% 15%',
  '--card': '0 0% 100%',
  '--card-foreground': '220 20% 15%',
  '--primary': '220 75% 50%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '220 12% 92%',
  '--secondary-foreground': '220 20% 20%',
  '--accent': '160 65% 40%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 70% 50%',
  '--destructive-foreground': '0 0% 100%',
  '--muted': '220 10% 90%',
  '--muted-foreground': '220 12% 50%',
  '--border': '220 15% 88%',
  '--ring': '220 75% 50%',
  '--radius': '0.125rem',
  '--input': '220 15% 88%',
  '--popover': '0 0% 100%',
  '--popover-foreground': '220 20% 15%',
}

// --- Types ---
interface UploadedFileData {
  name: string
  size: number
  data: string[][]
  columns: string[]
  assetIds: string[]
}

interface InsightsData {
  statistical_summary?: {
    mean?: Record<string, number>
    median?: Record<string, number>
    std_dev?: Record<string, number>
    record_count?: number
    column_count?: number
  }
  trends?: Array<{ trend?: string; direction?: string; percentage?: string; description?: string }>
  correlations?: Array<{ variables?: string; strength?: string; description?: string }>
  outliers?: Array<{ data_point?: string; column?: string; reason?: string; severity?: string }>
  recommendations?: Array<{ title?: string; description?: string; priority?: string; rationale?: string }>
}

interface ReportData {
  report_title?: string
  executive_summary?: string
  key_findings?: Array<{ finding?: string; details?: string; impact?: string }>
  trend_analysis?: string
  recommendations?: Array<{ recommendation?: string; rationale?: string; priority?: string }>
  conclusion?: string
}

interface MonitoringData {
  alerts?: Array<{
    metric?: string
    condition?: string
    threshold?: string
    current_value?: string
    severity?: string
    description?: string
    suggested_action?: string
  }>
  summary?: {
    total_alerts?: number
    critical_count?: number
    warning_count?: number
    info_count?: number
  }
  overall_status?: string
}

interface ThresholdConfig {
  metric: string
  condition: string
  value: string
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Sample Data ---
const SAMPLE_INSIGHTS: InsightsData = {
  statistical_summary: {
    mean: { revenue: 45230.5, customers: 1250.3, conversion_rate: 3.45 },
    median: { revenue: 42100.0, customers: 1180.0, conversion_rate: 3.2 },
    std_dev: { revenue: 12450.8, customers: 340.2, conversion_rate: 0.85 },
    record_count: 2450,
    column_count: 12,
  },
  trends: [
    { trend: 'Revenue Growth', direction: 'Increasing', percentage: '+12.5%', description: 'Consistent upward trend in monthly revenue over the last 6 months, driven primarily by enterprise segment expansion.' },
    { trend: 'Customer Churn', direction: 'Decreasing', percentage: '-3.2%', description: 'Churn rate has declined steadily, indicating improved customer retention strategies.' },
    { trend: 'Support Tickets', direction: 'Increasing', percentage: '+8.1%', description: 'Support ticket volume rising correlates with new feature releases in Q3.' },
  ],
  correlations: [
    { variables: 'Revenue vs Customer Count', strength: 'Strong', description: 'Strong positive correlation (r=0.87) between monthly revenue and active customer count.' },
    { variables: 'Churn vs Support Response Time', strength: 'Moderate', description: 'Moderate positive correlation (r=0.54) suggesting delayed support increases churn risk.' },
  ],
  outliers: [
    { data_point: 'March 2024 Revenue: $98,500', column: 'revenue', reason: 'Spike due to annual enterprise contract renewals', severity: 'info' },
    { data_point: 'July Churn: 8.2%', column: 'churn_rate', reason: 'Abnormally high churn following pricing changes', severity: 'critical' },
  ],
  recommendations: [
    { title: 'Invest in Enterprise Segment', description: 'Enterprise customers show 3x higher LTV. Allocate additional resources to enterprise sales.', priority: 'high', rationale: 'Enterprise revenue accounts for 60% of total with lower churn.' },
    { title: 'Improve Support SLA', description: 'Reduce average response time from 4h to 2h to lower churn correlation.', priority: 'medium', rationale: 'Data shows moderate correlation between support delays and churn.' },
    { title: 'Seasonal Adjustment Model', description: 'Implement seasonal forecasting to account for Q1 contract renewal spikes.', priority: 'low', rationale: 'March revenue outlier suggests predictable seasonal patterns.' },
  ],
}

const SAMPLE_MONITORING: MonitoringData = {
  alerts: [
    { metric: 'revenue', condition: '< 30000', threshold: '30000', current_value: '28450', severity: 'critical', description: 'Monthly revenue has dropped below minimum threshold', suggested_action: 'Review sales pipeline and activate recovery campaigns' },
    { metric: 'churn_rate', condition: '> 5', threshold: '5', current_value: '5.8', severity: 'warning', description: 'Customer churn rate exceeding acceptable limit', suggested_action: 'Investigate recent churned accounts for common patterns' },
    { metric: 'conversion_rate', condition: '< 2.5', threshold: '2.5', current_value: '2.3', severity: 'info', description: 'Conversion rate slightly below target', suggested_action: 'Review landing page performance and A/B test variations' },
  ],
  summary: { total_alerts: 3, critical_count: 1, warning_count: 1, info_count: 1 },
  overall_status: 'Warning',
}

const SAMPLE_CSV_DATA: string[][] = [
  ['2024-01', '32100', '1050', '3.1', '4.2'],
  ['2024-02', '35400', '1120', '3.3', '3.8'],
  ['2024-03', '98500', '1280', '3.8', '3.1'],
  ['2024-04', '41200', '1180', '3.2', '4.5'],
  ['2024-05', '43600', '1210', '3.4', '3.9'],
  ['2024-06', '45900', '1250', '3.5', '4.1'],
  ['2024-07', '38700', '1150', '2.9', '8.2'],
  ['2024-08', '47200', '1300', '3.6', '3.5'],
  ['2024-09', '49800', '1340', '3.7', '3.2'],
  ['2024-10', '52100', '1380', '3.9', '2.9'],
]

const SAMPLE_COLUMNS = ['month', 'revenue', 'customers', 'conversion_rate', 'churn_rate']

// --- Helper: parse CSV text ---
function parseCSV(text: string): { columns: string[]; data: string[][] } {
  const lines = text.split('\n').filter((l) => l.trim() !== '')
  if (lines.length === 0) return { columns: [], data: [] }
  const columns = lines[0].split(',').map((c) => c.trim().replace(/^"|"$/g, ''))
  const data = lines.slice(1).map((line) => {
    const vals: string[] = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        inQuotes = !inQuotes
      } else if (ch === ',' && !inQuotes) {
        vals.push(current.trim())
        current = ''
      } else {
        current += ch
      }
    }
    vals.push(current.trim())
    return vals
  })
  return { columns, data }
}

// --- Agent Status Panel ---
function AgentStatusPanel({
  activeAgentId,
  analysisComplete,
  reportReady,
  monitoringComplete,
}: {
  activeAgentId: string | null
  analysisComplete: boolean
  reportReady: boolean
  monitoringComplete: boolean
}) {
  const agents = [
    { id: DATA_INSIGHTS_AGENT, name: 'Data Insights Agent', purpose: 'Statistical analysis, trends, correlations, outliers' },
    { id: REPORT_GENERATOR_AGENT, name: 'Report Generator Agent', purpose: 'Professional PDF report generation' },
    { id: ANOMALY_MONITOR_AGENT, name: 'Anomaly Monitor Agent', purpose: 'Threshold-based anomaly detection' },
  ]

  return (
    <Card className="border rounded-sm shadow-none">
      <CardHeader className="p-3 pb-1">
        <CardTitle className="text-[11px] font-semibold tracking-tight flex items-center gap-1.5 text-muted-foreground uppercase">
          <FiSettings className="w-3 h-3" />
          Agent Status
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        <div className="space-y-1.5">
          {agents.map((agent) => {
            const isActive = activeAgentId === agent.id
            const isComplete =
              (agent.id === DATA_INSIGHTS_AGENT && analysisComplete) ||
              (agent.id === REPORT_GENERATOR_AGENT && reportReady) ||
              (agent.id === ANOMALY_MONITOR_AGENT && monitoringComplete)

            return (
              <div key={agent.id} className="flex items-center gap-2 text-xs py-1">
                <div className="flex-shrink-0">
                  {isActive ? (
                    <FiLoader className="w-3 h-3 animate-spin" style={{ color: 'hsl(220, 75%, 50%)' }} />
                  ) : isComplete ? (
                    <FiCheck className="w-3 h-3" style={{ color: 'hsl(160, 65%, 40%)' }} />
                  ) : (
                    <div className="w-3 h-3 rounded-full border" style={{ borderColor: 'hsl(220, 15%, 88%)' }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`font-medium ${isActive ? '' : 'text-muted-foreground'}`} style={isActive ? { color: 'hsl(220, 75%, 50%)' } : undefined}>
                    {agent.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground ml-1.5 hidden md:inline">
                    {agent.purpose}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// --- Main Page Component ---
export default function Page() {
  // Tab state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'insights' | 'monitoring'>('dashboard')

  // File/data state
  const [uploadedFile, setUploadedFile] = useState<UploadedFileData | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadLoading, setUploadLoading] = useState(false)

  // Agent results
  const [insightsData, setInsightsData] = useState<InsightsData | null>(null)
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [reportPdfUrl, setReportPdfUrl] = useState<string | null>(null)
  const [monitoringData, setMonitoringData] = useState<MonitoringData | null>(null)

  // Loading states
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [monitorLoading, setMonitorLoading] = useState(false)

  // Active agent tracker
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Thresholds
  const [thresholds, setThresholds] = useState<ThresholdConfig[]>([])

  // Error state
  const [inlineError, setInlineError] = useState<string | null>(null)

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // CSV text ref for agent calls
  const csvTextRef = useRef<string>('')

  // Handle sample data toggle
  useEffect(() => {
    if (showSampleData) {
      setUploadedFile({
        name: 'sample_business_data.csv',
        size: 2450,
        data: SAMPLE_CSV_DATA,
        columns: SAMPLE_COLUMNS,
        assetIds: [],
      })
      setInsightsData(SAMPLE_INSIGHTS)
      setMonitoringData(SAMPLE_MONITORING)
      setThresholds([
        { metric: 'revenue', condition: '<', value: '30000' },
        { metric: 'churn_rate', condition: '>', value: '5' },
      ])
      csvTextRef.current = SAMPLE_COLUMNS.join(',') + '\n' + SAMPLE_CSV_DATA.map((r) => r.join(',')).join('\n')
    } else {
      setUploadedFile(null)
      setInsightsData(null)
      setReportData(null)
      setReportPdfUrl(null)
      setMonitoringData(null)
      setThresholds([])
      csvTextRef.current = ''
      setInlineError(null)
    }
  }, [showSampleData])

  // Handle file upload
  const handleFileUpload = useCallback(async (file: File) => {
    setUploadError(null)
    setUploadLoading(true)
    setInlineError(null)

    try {
      // Check file type
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (!ext || !['csv', 'xlsx', 'xls'].includes(ext)) {
        setUploadError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)')
        setUploadLoading(false)
        return
      }

      // Upload file to get asset_ids
      const uploadResult = await uploadFiles(file)
      const assetIds = Array.isArray(uploadResult?.asset_ids) ? uploadResult.asset_ids : []

      if (ext === 'csv') {
        // Parse CSV client-side
        const text = await file.text()
        csvTextRef.current = text
        const parsed = parseCSV(text)
        setUploadedFile({
          name: file.name,
          size: file.size,
          data: parsed.data,
          columns: parsed.columns,
          assetIds,
        })
      } else {
        // Excel file - cannot parse client-side, just upload
        csvTextRef.current = ''
        setUploadedFile({
          name: file.name,
          size: file.size,
          data: [],
          columns: [],
          assetIds,
        })
      }

      // Reset previous results
      setInsightsData(null)
      setReportData(null)
      setReportPdfUrl(null)
      setMonitoringData(null)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploadLoading(false)
    }
  }, [])

  // Analyze Data
  const handleAnalyze = useCallback(async () => {
    if (!uploadedFile) return
    setAnalysisLoading(true)
    setActiveAgentId(DATA_INSIGHTS_AGENT)
    setInlineError(null)

    try {
      const csvContent = csvTextRef.current || `File: ${uploadedFile.name}\nColumns: ${uploadedFile.columns.join(', ')}`
      const message = `Analyze this dataset and provide statistical summary, trends, correlations, outliers, and recommendations.\n\nDataset:\n${csvContent}`

      const result = await callAIAgent(
        message,
        DATA_INSIGHTS_AGENT,
        uploadedFile.assetIds.length > 0 ? { assets: uploadedFile.assetIds } : undefined
      )

      if (result?.success) {
        const data = result?.response?.result
        setInsightsData(data as InsightsData)
        setActiveTab('insights')
      } else {
        setInlineError(result?.error ?? result?.response?.message ?? 'Analysis failed')
      }
    } catch (err) {
      setInlineError(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setAnalysisLoading(false)
      setActiveAgentId(null)
    }
  }, [uploadedFile])

  // Generate Report
  const handleGenerateReport = useCallback(async () => {
    if (!insightsData) return
    setReportLoading(true)
    setActiveAgentId(REPORT_GENERATOR_AGENT)
    setInlineError(null)

    try {
      const message = `Generate a professional analytics report based on these findings:\n\n${JSON.stringify(insightsData, null, 2)}`

      const result = await callAIAgent(message, REPORT_GENERATOR_AGENT)

      if (result?.success) {
        const data = result?.response?.result
        setReportData(data as ReportData)

        // Extract PDF URL from module_outputs
        const files = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs.artifact_files
          : []
        const pdfUrl = files?.[0]?.file_url ?? null
        setReportPdfUrl(pdfUrl)
      } else {
        setInlineError(result?.error ?? result?.response?.message ?? 'Report generation failed')
      }
    } catch (err) {
      setInlineError(err instanceof Error ? err.message : 'Report generation failed')
    } finally {
      setReportLoading(false)
      setActiveAgentId(null)
    }
  }, [insightsData])

  // Activate Monitor
  const handleActivateMonitor = useCallback(async () => {
    if (!uploadedFile || thresholds.length === 0) return
    setMonitorLoading(true)
    setActiveAgentId(ANOMALY_MONITOR_AGENT)
    setInlineError(null)

    try {
      const csvContent = csvTextRef.current || `File: ${uploadedFile.name}\nColumns: ${uploadedFile.columns.join(', ')}`
      const message = `Evaluate this dataset against these thresholds and flag any anomalies.\n\nDataset:\n${csvContent}\n\nThresholds:\n${JSON.stringify(thresholds, null, 2)}`

      const result = await callAIAgent(
        message,
        ANOMALY_MONITOR_AGENT,
        uploadedFile.assetIds.length > 0 ? { assets: uploadedFile.assetIds } : undefined
      )

      if (result?.success) {
        const data = result?.response?.result
        setMonitoringData(data as MonitoringData)
      } else {
        setInlineError(result?.error ?? result?.response?.message ?? 'Monitoring failed')
      }
    } catch (err) {
      setInlineError(err instanceof Error ? err.message : 'Monitoring failed')
    } finally {
      setMonitorLoading(false)
      setActiveAgentId(null)
    }
  }, [uploadedFile, thresholds])

  const tabs = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: FiDatabase },
    { key: 'insights' as const, label: 'Insights', icon: FiBarChart2 },
    { key: 'monitoring' as const, label: 'Monitoring', icon: FiActivity },
  ]

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        {/* Header */}
        <header className="border-b sticky top-0 z-40 bg-card" style={{ borderColor: 'hsl(220, 15%, 88%)' }}>
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-sm flex items-center justify-center" style={{ background: 'hsl(220, 75%, 50%)' }}>
                <FiBarChart2 className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight leading-none">DataPulse</h1>
                <p className="text-[10px] text-muted-foreground leading-none mt-0.5">Agentic Data Analyzer</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Tab Navigation */}
              <nav className="flex items-center gap-0.5 p-0.5 rounded-sm" style={{ background: 'hsl(220, 10%, 90%)' }}>
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.key
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-medium transition-colors ${isActive ? 'bg-card text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  )
                })}
              </nav>

              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2 pl-3 border-l" style={{ borderColor: 'hsl(220, 15%, 88%)' }}>
                <Label htmlFor="sample-toggle" className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium cursor-pointer">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                  className="scale-75"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-4">
          {/* Inline Error */}
          {inlineError && (
            <div className="mb-4 flex items-center gap-2 p-3 rounded-sm border text-xs" style={{ background: 'hsl(0, 70%, 97%)', borderColor: 'hsl(0, 70%, 90%)', color: 'hsl(0, 70%, 40%)' }}>
              <FiInfo className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{inlineError}</span>
              <button onClick={() => setInlineError(null)} className="text-xs font-medium underline">Dismiss</button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-4">
            {/* Tab Content */}
            <div>
              {activeTab === 'dashboard' && (
                <DashboardTab
                  uploadedFile={uploadedFile}
                  setUploadedFile={setUploadedFile}
                  onAnalyze={handleAnalyze}
                  analysisLoading={analysisLoading}
                  analysisComplete={insightsData !== null}
                  uploadError={uploadError}
                  setUploadError={setUploadError}
                  uploadLoading={uploadLoading}
                  setUploadLoading={setUploadLoading}
                  handleFileUpload={handleFileUpload}
                />
              )}
              {activeTab === 'insights' && (
                <InsightsTab
                  insightsData={insightsData}
                  reportData={reportData}
                  reportPdfUrl={reportPdfUrl}
                  onGenerateReport={handleGenerateReport}
                  reportLoading={reportLoading}
                  analysisComplete={insightsData !== null}
                />
              )}
              {activeTab === 'monitoring' && (
                <MonitoringTab
                  columns={uploadedFile?.columns ?? []}
                  thresholds={thresholds}
                  setThresholds={setThresholds}
                  monitoringData={monitoringData}
                  onActivateMonitor={handleActivateMonitor}
                  monitorLoading={monitorLoading}
                  hasData={uploadedFile !== null}
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <AgentStatusPanel
                activeAgentId={activeAgentId}
                analysisComplete={insightsData !== null}
                reportReady={reportData !== null}
                monitoringComplete={monitoringData !== null}
              />

              {/* Quick Stats */}
              {uploadedFile && (
                <Card className="border rounded-sm shadow-none">
                  <CardHeader className="p-3 pb-1">
                    <CardTitle className="text-[11px] font-semibold tracking-tight text-muted-foreground uppercase flex items-center gap-1.5">
                      <FiDatabase className="w-3 h-3" />
                      Dataset
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-0">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">File</span>
                        <span className="font-medium truncate ml-2 max-w-[140px]">{uploadedFile.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rows</span>
                        <span className="font-medium">{(uploadedFile.data?.length ?? 0).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Columns</span>
                        <span className="font-medium">{uploadedFile.columns.length}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Workflow Progress */}
              <Card className="border rounded-sm shadow-none">
                <CardHeader className="p-3 pb-1">
                  <CardTitle className="text-[11px] font-semibold tracking-tight text-muted-foreground uppercase flex items-center gap-1.5">
                    <FiActivity className="w-3 h-3" />
                    Workflow
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <div className="space-y-2">
                    {[
                      { label: '1. Upload Data', done: uploadedFile !== null },
                      { label: '2. Run Analysis', done: insightsData !== null },
                      { label: '3. Generate Report', done: reportData !== null },
                      { label: '4. Monitor Anomalies', done: monitoringData !== null },
                    ].map((step, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        {step.done ? (
                          <FiCheck className="w-3 h-3 flex-shrink-0" style={{ color: 'hsl(160, 65%, 40%)' }} />
                        ) : (
                          <div className="w-3 h-3 rounded-full border flex-shrink-0" style={{ borderColor: 'hsl(220, 15%, 88%)' }} />
                        )}
                        <span className={step.done ? 'font-medium' : 'text-muted-foreground'}>{step.label}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
