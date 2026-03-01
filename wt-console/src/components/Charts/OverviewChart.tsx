import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const defaultData = [120, 180, 150, 220, 280, 240, 320]

interface OverviewChartProps {
  data?: number[]
  color?: string
  height?: number
}

export function OverviewChart({ data = defaultData, color = '#06b6d4', height = 200 }: OverviewChartProps) {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!el.current) return
    const chart = echarts.init(el.current)
    const option: EChartsOption = {
      grid: { top: 20, right: 20, bottom: 30, left: 45 },
      xAxis: { type: 'category', show: false, data: data.map((_, i) => String(i)) },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }, axisLabel: { color: '#8b949e' } },
      series: [
        {
          type: 'line',
          data,
          smooth: true,
          symbol: 'none',
          lineStyle: { color },
          areaStyle: { color: `${color}20` },
        },
      ],
    }
    chart.setOption(option)
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      chart.dispose()
    }
  }, [data, color])

  return <div ref={el} style={{ width: '100%', height }} />
}
