'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  FiAlertTriangle,
  FiPlus,
  FiTrash2,
  FiActivity,
  FiLoader,
  FiShield,
  FiAlertCircle,
  FiInfo,
  FiCheckCircle,
} from 'react-icons/fi'

interface ThresholdConfig {
  metric: string
  condition: string
  value: string
}

interface Alert {
  metric?: string
  condition?: string
  threshold?: string
  current_value?: string
  severity?: string
  description?: string
  suggested_action?: string
}

interface MonitoringSummary {
  total_alerts?: number
  critical_count?: number
  warning_count?: number
  info_count?: number
}

interface MonitoringData {
  alerts?: Alert[]
  summary?: MonitoringSummary
  overall_status?: string
}

interface MonitoringTabProps {
  columns: string[]
  thresholds: ThresholdConfig[]
  setThresholds: React.Dispatch<React.SetStateAction<ThresholdConfig[]>>
  monitoringData: MonitoringData | null
  onActivateMonitor: () => void
  monitorLoading: boolean
  hasData: boolean
}

function getSeverityColor(severity: string | undefined): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return 'hsl(0, 70%, 50%)'
  if (s === 'warning') return 'hsl(35, 80%, 50%)'
  return 'hsl(220, 75%, 50%)'
}

function getSeverityBg(severity: string | undefined): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return 'hsl(0, 70%, 97%)'
  if (s === 'warning') return 'hsl(35, 80%, 97%)'
  return 'hsl(220, 75%, 97%)'
}

function getSeverityIcon(severity: string | undefined) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return <FiAlertCircle className="w-4 h-4" style={{ color: 'hsl(0, 70%, 50%)' }} />
  if (s === 'warning') return <FiAlertTriangle className="w-4 h-4" style={{ color: 'hsl(35, 80%, 50%)' }} />
  return <FiInfo className="w-4 h-4" style={{ color: 'hsl(220, 75%, 50%)' }} />
}

function getStatusColor(status: string | undefined): string {
  const s = (status ?? '').toLowerCase()
  if (s.includes('critical')) return 'hsl(0, 70%, 50%)'
  if (s.includes('warning')) return 'hsl(35, 80%, 50%)'
  return 'hsl(160, 65%, 40%)'
}

const CONDITIONS = ['>', '<', '>=', '<=', '==', '!=']

export default function MonitoringTab({
  columns,
  thresholds,
  setThresholds,
  monitoringData,
  onActivateMonitor,
  monitorLoading,
  hasData,
}: MonitoringTabProps) {
  const [newMetric, setNewMetric] = useState('')
  const [newCondition, setNewCondition] = useState('>')
  const [newValue, setNewValue] = useState('')

  const handleAddThreshold = () => {
    if (!newMetric || !newCondition || !newValue) return
    setThresholds(prev => [...prev, { metric: newMetric, condition: newCondition, value: newValue }])
    setNewMetric('')
    setNewCondition('>')
    setNewValue('')
  }

  const handleRemoveThreshold = (index: number) => {
    setThresholds(prev => prev.filter((_, i) => i !== index))
  }

  const alerts = Array.isArray(monitoringData?.alerts) ? monitoringData.alerts : []
  const summary = monitoringData?.summary

  if (!hasData) {
    return (
      <Card className="border rounded-sm shadow-none">
        <CardContent className="p-8 text-center">
          <FiShield className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground mb-1">No dataset loaded</p>
          <p className="text-xs text-muted-foreground">
            Upload a dataset in the Dashboard tab to configure anomaly monitoring
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Threshold Configuration */}
      <Card className="border rounded-sm shadow-none">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
            <FiShield className="w-4 h-4" style={{ color: 'hsl(220, 75%, 50%)' }} />
            Threshold Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="flex items-end gap-2 flex-wrap">
            <div className="flex-1 min-w-[140px]">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1 block">Metric</Label>
              <Select value={newMetric} onValueChange={setNewMetric}>
                <SelectTrigger className="h-8 rounded-sm text-xs">
                  <SelectValue placeholder="Select column" />
                </SelectTrigger>
                <SelectContent className="rounded-sm">
                  {columns.map((col) => (
                    <SelectItem key={col} value={col} className="text-xs">{col}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-[80px]">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1 block">Condition</Label>
              <Select value={newCondition} onValueChange={setNewCondition}>
                <SelectTrigger className="h-8 rounded-sm text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-sm">
                  {CONDITIONS.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs font-mono">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-[100px]">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1 block">Value</Label>
              <Input
                type="number"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="0"
                className="h-8 rounded-sm text-xs"
              />
            </div>
            <Button
              onClick={handleAddThreshold}
              disabled={!newMetric || !newCondition || !newValue}
              size="sm"
              className="h-8 rounded-sm text-xs gap-1"
              style={{ background: 'hsl(220, 75%, 50%)' }}
            >
              <FiPlus className="w-3.5 h-3.5" />
              Add
            </Button>
          </div>

          {/* Threshold List */}
          {thresholds.length > 0 && (
            <div className="mt-3 space-y-1">
              <Separator className="my-2" />
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
                Active Thresholds ({thresholds.length})
              </p>
              {thresholds.map((t, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-sm border text-xs" style={{ borderColor: 'hsl(220, 15%, 90%)' }}>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="rounded-sm text-[10px] py-0 px-1.5 font-mono">
                      {t.metric}
                    </Badge>
                    <span className="font-mono text-muted-foreground">{t.condition}</span>
                    <span className="font-semibold font-mono">{t.value}</span>
                  </div>
                  <Button
                    onClick={() => handleRemoveThreshold(i)}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 rounded-sm"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" style={{ color: 'hsl(0, 70%, 50%)' }} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activate Monitor Button */}
      <Card className="border rounded-sm shadow-none">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiActivity className="w-4 h-4" style={{ color: 'hsl(220, 75%, 50%)' }} />
              <div>
                <p className="text-sm font-semibold">Anomaly Monitor</p>
                <p className="text-xs text-muted-foreground">
                  {thresholds.length > 0
                    ? `Evaluate dataset against ${thresholds.length} threshold${thresholds.length > 1 ? 's' : ''}`
                    : 'Add thresholds above, then activate monitoring'}
                </p>
              </div>
            </div>
            <Button
              onClick={onActivateMonitor}
              disabled={monitorLoading || thresholds.length === 0}
              size="sm"
              className="rounded-sm text-xs h-8 gap-1"
              style={{ background: 'hsl(220, 75%, 50%)' }}
            >
              {monitorLoading ? (
                <>
                  <FiLoader className="w-3.5 h-3.5 animate-spin" />
                  Monitoring...
                </>
              ) : (
                <>
                  <FiActivity className="w-3.5 h-3.5" />
                  Activate Monitor
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Bar */}
      {monitoringData && summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Card className="border rounded-sm shadow-none">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Status</p>
              <Badge className="rounded-sm text-[10px] py-0 px-1.5 mt-1 text-white" style={{ background: getStatusColor(monitoringData?.overall_status) }}>
                {monitoringData?.overall_status ?? 'Unknown'}
              </Badge>
            </CardContent>
          </Card>
          <Card className="border rounded-sm shadow-none">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Total Alerts</p>
              <p className="text-lg font-semibold" style={{ color: 'hsl(220, 75%, 50%)' }}>
                {summary?.total_alerts ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="border rounded-sm shadow-none">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Critical</p>
              <p className="text-lg font-semibold" style={{ color: 'hsl(0, 70%, 50%)' }}>
                {summary?.critical_count ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="border rounded-sm shadow-none">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Warning</p>
              <p className="text-lg font-semibold" style={{ color: 'hsl(35, 80%, 50%)' }}>
                {summary?.warning_count ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="border rounded-sm shadow-none">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Info</p>
              <p className="text-lg font-semibold" style={{ color: 'hsl(220, 75%, 50%)' }}>
                {summary?.info_count ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alert Feed */}
      {alerts.length > 0 && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
              <FiAlertTriangle className="w-4 h-4" style={{ color: 'hsl(0, 70%, 50%)' }} />
              Alert Feed
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <ScrollArea className="max-h-[500px]">
              <div className="space-y-2">
                {alerts.map((alert, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-sm"
                    style={{
                      background: getSeverityBg(alert?.severity),
                      border: `1px solid ${getSeverityColor(alert?.severity)}30`,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex-shrink-0">
                        {getSeverityIcon(alert?.severity)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-xs font-semibold">{alert?.metric ?? 'Unknown Metric'}</span>
                          {alert?.severity && (
                            <Badge className="rounded-sm text-[10px] py-0 px-1.5 text-white" style={{ background: getSeverityColor(alert.severity) }}>
                              {alert.severity}
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-3 mb-1 text-xs text-muted-foreground">
                          {alert?.condition && (
                            <span>Condition: <span className="font-mono font-medium">{alert.condition}</span></span>
                          )}
                          {alert?.threshold && (
                            <span>Threshold: <span className="font-mono font-medium">{alert.threshold}</span></span>
                          )}
                          {alert?.current_value && (
                            <span>Current: <span className="font-mono font-semibold" style={{ color: getSeverityColor(alert?.severity) }}>{alert.current_value}</span></span>
                          )}
                        </div>

                        {alert?.description && (
                          <p className="text-xs text-muted-foreground leading-relaxed mb-1">{alert.description}</p>
                        )}
                        {alert?.suggested_action && (
                          <div className="flex items-start gap-1.5 mt-1.5 p-2 rounded-sm" style={{ background: 'hsla(220, 15%, 97%, 0.8)' }}>
                            <FiCheckCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: 'hsl(160, 65%, 40%)' }} />
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                              <span className="font-medium">Suggested: </span>
                              {alert.suggested_action}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Empty Alert State */}
      {monitoringData && alerts.length === 0 && (
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-8 text-center">
            <FiCheckCircle className="w-10 h-10 mx-auto mb-3" style={{ color: 'hsl(160, 65%, 40%)' }} />
            <p className="text-sm font-medium text-foreground mb-1">No anomalies detected</p>
            <p className="text-xs text-muted-foreground">
              All metrics are within the configured thresholds
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
