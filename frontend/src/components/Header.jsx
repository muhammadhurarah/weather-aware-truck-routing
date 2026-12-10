import { CloudSun, Loader2, CheckCircle2, CircleAlert, Radar } from 'lucide-react'

const STATUS = {
  idle: { text: 'Ready — enter a trip to analyze', Icon: Radar, cls: 'text-slate-300' },
  loading: { text: 'Analyzing routes & forecasts…', Icon: Loader2, cls: 'text-amber-200', spin: true },
  success: { text: 'Analysis complete', Icon: CheckCircle2, cls: 'text-emerald-300' },
  error: { text: 'Analysis failed', Icon: CircleAlert, cls: 'text-red-300' },
}

export default function Header({ status }) {
  const { text, Icon, cls, spin } = STATUS[status]
  return (
    <header className="bg-navy-900 text-white shadow-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/20 ring-1 ring-teal-300/40"><CloudSun className="h-5 w-5 text-teal-200" /></span>
          <div>
            <p className="text-lg font-bold leading-tight tracking-tight">WeatherRoute</p>
            <h1 className="text-xs font-medium text-slate-300">Route planning · weather-aware truck routing</h1>
          </div>
        </div>
        <p role="status" aria-live="polite" className={`flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ${cls}`}>
          <Icon aria-hidden className={`h-4 w-4 ${spin ? 'animate-spin' : ''}`} /> {text}
        </p>
      </div>
    </header>
  )
}
