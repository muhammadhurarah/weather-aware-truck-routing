import { memo, useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { RISK, RISK_LEVELS } from '../../lib/risk'

function RouteCompareChart({ routes }) {
  const data = useMemo(() => routes.map((r) => ({ name: r.name, ...r.risk_miles })), [routes])
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-navy-900">Risk miles by route</h3>
      <div className="h-56" role="img" aria-label="Stacked bar chart comparing risk miles of each route">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} unit=" mi" />
            <Tooltip formatter={(v, n) => [`${Number(v).toFixed(1)} mi`, RISK[n]?.label ?? n]} />
            <Legend formatter={(v) => RISK[v]?.label ?? 'No data'} wrapperStyle={{ fontSize: 12 }} />
            {RISK_LEVELS.map((k) => <Bar key={k} dataKey={k} stackId="r" fill={RISK[k].color} isAnimationActive={false} />)}
            <Bar dataKey="unknown" stackId="r" fill="#94a3b8" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
export default memo(RouteCompareChart)
