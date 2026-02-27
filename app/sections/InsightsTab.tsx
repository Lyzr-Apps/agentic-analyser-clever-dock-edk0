'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  FiTrendingUp,
  FiTrendingDown,
  FiAlertTriangle,
  FiTarget,
  FiFileText,
  FiDownload,
  FiLoader,
  FiBarChart2,
  FiActivity,
  FiCheckCircle,
} from 'react-icons/fi'

interface StatisticalSummary {
  mean?: Record<string, number>
  median?: Record<string, number>
  std_dev?: Record<string, number>
  record_count?: number
  column_count?: number
}

interface Trend {
  trend?: string
  direction?: string
  percentage?: string
  description?: string
}

interface Correlation {
  variables?: string
  strength?: string
  description?: string
}

interface Outlier {
  data_point?: string
  column?: string
  reason?: string
  severity?: string
}

interface Recommendation {
  title?: string
  description?: string
  priority?: string
  rationale?: string
}

interface InsightsData {
  statistical_summary?: StatisticalSummary
  trends?: Trend[]
  correlations?: Correlation[]
  outliers?: Outlier[]
  recommendations?: Recommendation[]
}

interface ReportData {
  report_title?: string
  executive_summary?: string
  key_findings?: Array<{ finding?: string; details?: string; impact?: string }>
  trend_analysis?: string
  recommendations?: Array<{ recommendation?: string; rationale?: string; priority?: string }>
  conclusion?: string
}

interface InsightsTabProps {
  insightsData: InsightsData | null
  reportData: ReportData | null
  reportPdfUrl: string | null
  onGenerateReport: () => void
  reportLoading: boolean
  analysisComplete: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-base mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-xs leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-xs leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getSeverityColor(severity: string | undefined): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical' || s === 'high') return 'hsl(0, 70%, 50%)'
  if (s === 'warning' || s === 'medium') return 'hsl(35, 80%, 50%)'
  return 'hsl(220, 75%, 50%)'
}

function getSeverityBg(severity: string | undefined): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical' || s === 'high') return 'hsl(0, 70%, 97%)'
  if (s === 'warning' || s === 'medium') return 'hsl(35, 80%, 97%)'
  return 'hsl(220, 75%, 97%)'
}

function getPriorityColor(priority: string | undefined): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'hsl(0, 70%, 50%)'
  if (p === 'medium') return 'hsl(35, 80%, 50%)'
  return 'hsl(160, 65%, 40%)'
}

function getStrengthColor(strength: string | undefined): string {
  const s = (strength ?? '').toLowerCase()
  if (s === 'strong') return 'hsl(160, 65%, 40%)'
  if (s === 'moderate') return 'hsl(35, 80%, 50%)'
  return 'hsl(220, 75%, 50%)'
}

export default function InsightsTab({
  insightsData,
  reportData,
  reportPdfUrl,
  onGenerateReport,
  reportLoading,
  analysisComplete,
}: InsightsTabProps) {
  if (!analysisComplete || !insightsData) {
    return (
      <Card className="border rounded-sm shadow-none">
        <CardContent className="p-8 text-center">
          <FiBarChart2 className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground mb-1">No analysis results yet</p>
          <p className="text-xs text-muted-foreground">
            Upload a dataset and run analysis from the Dashboard tab to see insights here
          </p>
        </CardContent>
      </Card>
    )
  }

  const stats = insightsData?.statistical_summary
  const trends = Array.isArray(insightsData?.trends) ? insightsData.trends : []
  const correlations = Array.isArray(insightsData?.correlations) ? insightsData.correlations : []
  const outliers = Array.isArray(insightsData?.outliers) ? insightsData.outliers : []
  const recommendations = Array.isArray(insightsData?.recommendations) ? insightsData.recommendations : []

  const meanEntries = stats?.mean ? Object.entries(stats.mean) : []
  const medianEntries = stats?.median ? Object.entries(stats.median) : []

  return (
    <div className="space-y-4">
      {/* Summary Metric Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Records</p>
            <p className="text-lg font-semibold" style={{ color: 'hsl(220, 75%, 50%)' }}>
              {stats?.record_count?.toLocaleString() ?? '--'}
            </p>
          </CardContent>
        </Card>
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Columns</p>
            <p className="text-lg font-semibold" style={{ color: 'hsl(160, 65%, 40%)' }}>
              {stats?.column_count ?? '--'}
            </p>
          </CardContent>
        </Card>
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Trends</p>
            <p className="text-lg font-semibold" style={{ color: 'hsl(280, 55%, 55%)' }}>
              {trends.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Correlations</p>
            <p className="text-lg font-semibold" style={{ color: 'hsl(35, 80%, 50%)' }}>
              {correlations.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Outliers</p>
            <p className="text-lg font-semibold" style={{ color: 'hsl(0, 70%, 50%)' }}>
              {outliers.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Recommendations</p>
            <p className="text-lg font-semibold" style={{ color: 'hsl(220, 75%, 50%)' }}>
              {recommendations.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Statistical Summary - Mean & Median */}
      {(meanEntries.length > 0 || medianEntries.length > 0) && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <FiBarChart2 className="w-4 h-4" style={{ color: 'hsl(220, 75%, 50%)' }} />
              Statistical Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {meanEntries.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Mean Values</p>
                  <div className="space-y-1">
                    {meanEntries.map(([key, val]) => (
                      <div key={key} className="flex items-center justify-between text-xs py-1 border-b" style={{ borderColor: 'hsl(220, 15%, 94%)' }}>
                        <span className="text-muted-foreground font-medium">{key}</span>
                        <span className="font-semibold font-mono">{typeof val === 'number' ? val.toFixed(2) : String(val ?? '--')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {medianEntries.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Median Values</p>
                  <div className="space-y-1">
                    {medianEntries.map(([key, val]) => (
                      <div key={key} className="flex items-center justify-between text-xs py-1 border-b" style={{ borderColor: 'hsl(220, 15%, 94%)' }}>
                        <span className="text-muted-foreground font-medium">{key}</span>
                        <span className="font-semibold font-mono">{typeof val === 'number' ? val.toFixed(2) : String(val ?? '--')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trends */}
      {trends.length > 0 && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <FiTrendingUp className="w-4 h-4" style={{ color: 'hsl(160, 65%, 40%)' }} />
              Identified Trends
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="space-y-3">
              {trends.map((t, i) => {
                const isUp = (t?.direction ?? '').toLowerCase().includes('up') || (t?.direction ?? '').toLowerCase().includes('increas')
                const isDown = (t?.direction ?? '').toLowerCase().includes('down') || (t?.direction ?? '').toLowerCase().includes('decreas')
                return (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-sm border" style={{ borderColor: 'hsl(220, 15%, 90%)' }}>
                    <div className="mt-0.5">
                      {isUp ? (
                        <FiTrendingUp className="w-4 h-4" style={{ color: 'hsl(160, 65%, 40%)' }} />
                      ) : isDown ? (
                        <FiTrendingDown className="w-4 h-4" style={{ color: 'hsl(0, 70%, 50%)' }} />
                      ) : (
                        <FiActivity className="w-4 h-4" style={{ color: 'hsl(35, 80%, 50%)' }} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold">{t?.trend ?? 'Unknown Trend'}</span>
                        {t?.percentage && (
                          <Badge variant="outline" className="rounded-sm text-[10px] py-0 px-1" style={{ color: isUp ? 'hsl(160, 65%, 40%)' : isDown ? 'hsl(0, 70%, 50%)' : 'hsl(35, 80%, 50%)' }}>
                            {t.percentage}
                          </Badge>
                        )}
                        {t?.direction && (
                          <Badge variant="secondary" className="rounded-sm text-[10px] py-0 px-1">
                            {t.direction}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{t?.description ?? ''}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Correlations */}
      {correlations.length > 0 && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <FiTarget className="w-4 h-4" style={{ color: 'hsl(280, 55%, 55%)' }} />
              Correlations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="space-y-2">
              {correlations.map((c, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-sm border" style={{ borderColor: 'hsl(220, 15%, 90%)' }}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-semibold">{c?.variables ?? 'Unknown'}</span>
                      {c?.strength && (
                        <Badge variant="outline" className="rounded-sm text-[10px] py-0 px-1" style={{ color: getStrengthColor(c.strength), borderColor: getStrengthColor(c.strength) }}>
                          {c.strength}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{c?.description ?? ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Outliers */}
      {outliers.length > 0 && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <FiAlertTriangle className="w-4 h-4" style={{ color: 'hsl(0, 70%, 50%)' }} />
              Outliers Detected
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="space-y-2">
              {outliers.map((o, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-sm" style={{ background: getSeverityBg(o?.severity), border: `1px solid ${getSeverityColor(o?.severity)}20` }}>
                  <FiAlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: getSeverityColor(o?.severity) }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="text-xs font-semibold">{o?.data_point ?? 'Unknown'}</span>
                      {o?.column && (
                        <Badge variant="outline" className="rounded-sm text-[10px] py-0 px-1">
                          {o.column}
                        </Badge>
                      )}
                      {o?.severity && (
                        <Badge className="rounded-sm text-[10px] py-0 px-1 text-white" style={{ background: getSeverityColor(o.severity) }}>
                          {o.severity}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{o?.reason ?? ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <FiCheckCircle className="w-4 h-4" style={{ color: 'hsl(160, 65%, 40%)' }} />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="space-y-3">
              {recommendations.map((r, i) => (
                <div key={i} className="p-3 rounded-sm border" style={{ borderColor: 'hsl(220, 15%, 90%)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold">{r?.title ?? `Recommendation ${i + 1}`}</span>
                    {r?.priority && (
                      <Badge className="rounded-sm text-[10px] py-0 px-1.5 text-white" style={{ background: getPriorityColor(r.priority) }}>
                        {r.priority}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-1">{r?.description ?? ''}</p>
                  {r?.rationale && (
                    <p className="text-[11px] text-muted-foreground italic leading-relaxed">
                      Rationale: {r.rationale}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generate Report */}
      <Card className="border rounded-sm shadow-none">
        <CardContent className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <FiFileText className="w-4 h-4" style={{ color: 'hsl(220, 75%, 50%)' }} />
              <div>
                <p className="text-sm font-semibold">Generate Report</p>
                <p className="text-xs text-muted-foreground">Create a professional PDF report from the analysis</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {reportPdfUrl && (
                <a href={reportPdfUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="rounded-sm text-xs h-8 gap-1">
                    <FiDownload className="w-3.5 h-3.5" />
                    Download PDF
                  </Button>
                </a>
              )}
              <Button
                onClick={onGenerateReport}
                disabled={reportLoading}
                variant="outline"
                size="sm"
                className="rounded-sm text-xs h-8 gap-1"
              >
                {reportLoading ? (
                  <>
                    <FiLoader className="w-3.5 h-3.5 animate-spin" />
                    Generating...
                  </>
                ) : reportData ? (
                  <>
                    <FiFileText className="w-3.5 h-3.5" />
                    Regenerate Report
                  </>
                ) : (
                  <>
                    <FiFileText className="w-3.5 h-3.5" />
                    Generate Report
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Preview */}
      {reportData && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight">
              {reportData?.report_title ?? 'Analytics Report'}
            </CardTitle>
            {reportData?.executive_summary && (
              <CardDescription className="text-xs mt-1">
                {renderMarkdown(reportData.executive_summary)}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-4">
            {/* Key Findings */}
            {Array.isArray(reportData?.key_findings) && reportData.key_findings.length > 0 && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Key Findings</p>
                <div className="space-y-2">
                  {reportData.key_findings.map((f, i) => (
                    <div key={i} className="p-2 rounded-sm border" style={{ borderColor: 'hsl(220, 15%, 90%)' }}>
                      <p className="text-xs font-semibold mb-0.5">{f?.finding ?? ''}</p>
                      <p className="text-xs text-muted-foreground">{f?.details ?? ''}</p>
                      {f?.impact && (
                        <p className="text-[11px] mt-1" style={{ color: 'hsl(220, 75%, 50%)' }}>
                          Impact: {f.impact}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trend Analysis */}
            {reportData?.trend_analysis && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Trend Analysis</p>
                {renderMarkdown(reportData.trend_analysis)}
              </div>
            )}

            {/* Report Recommendations */}
            {Array.isArray(reportData?.recommendations) && reportData.recommendations.length > 0 && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Report Recommendations</p>
                <div className="space-y-2">
                  {reportData.recommendations.map((r, i) => (
                    <div key={i} className="p-2 rounded-sm border" style={{ borderColor: 'hsl(220, 15%, 90%)' }}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold">{r?.recommendation ?? ''}</span>
                        {r?.priority && (
                          <Badge className="rounded-sm text-[10px] py-0 px-1.5 text-white" style={{ background: getPriorityColor(r.priority) }}>
                            {r.priority}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{r?.rationale ?? ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Conclusion */}
            {reportData?.conclusion && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Conclusion</p>
                {renderMarkdown(reportData.conclusion)}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
