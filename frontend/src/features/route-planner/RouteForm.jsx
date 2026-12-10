import { memo, useState } from 'react'
import { ArrowDownUp, Gauge, Route as RouteIcon, Weight } from 'lucide-react'
import Spinner from '../../components/ui/Spinner'
import { localTimeZoneName } from '../../lib/format'
import LocationInput from './LocationInput'
import { CHECKPOINT_INTERVALS, VEHICLE_MODES, buildPayload, defaultDeparture, validateRouteForm } from './validation'

const EMPTY = { label: '' }

function RouteForm({ onSubmit, isLoading }) {
  const [values, setValues] = useState(() => ({
    origin: EMPTY, destination: EMPTY, ...defaultDeparture(), loadWeight: '42000', interval: 10, vehicleMode: 'truck', includeStops: false,
  }))
  const [errors, setErrors] = useState({})
  const set = (patch) => setValues((v) => ({ ...v, ...patch }))

  const submit = (e) => {
    e.preventDefault()
    if (isLoading) return // prevent duplicate submissions
    const found = validateRouteForm(values)
    setErrors(found)
    if (Object.keys(found).length === 0) onSubmit(buildPayload(values))
  }

  const swap = () => set({ origin: values.destination, destination: values.origin })

  return (
    <form onSubmit={submit} noValidate className="card space-y-4 p-4 sm:p-5" aria-label="Route search">
      <div className="space-y-3">
        <LocationInput label="Origin" name="origin" placeholder="e.g. Dallas, TX" value={values.origin} onChange={(origin) => set({ origin })} error={errors.origin} />
        <div className="flex justify-center">
          <button type="button" onClick={swap} className="rounded-full border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 hover:text-navy-900" aria-label="Swap origin and destination">
            <ArrowDownUp aria-hidden className="h-4 w-4" />
          </button>
        </div>
        <LocationInput label="Destination" name="destination" placeholder="e.g. Denver, CO" value={values.destination} onChange={(destination) => set({ destination })} error={errors.destination} />
      </div>

      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="departure-date" className="field-label">Departure date</label>
          <input id="departure-date" type="date" className="field-input" value={values.date} aria-invalid={!!errors.date} onChange={(e) => set({ date: e.target.value })} />
          {errors.date && <p className="field-error">{errors.date}</p>}
        </div>
        <div className="min-w-0">
          <label htmlFor="departure-time" className="field-label">Departure time</label>
          <input id="departure-time" type="time" className="field-input" value={values.time} aria-invalid={!!errors.time} onChange={(e) => set({ time: e.target.value })} />
          {errors.time && <p className="field-error">{errors.time}</p>}
        </div>
      </div>
      <p className="-mt-2 text-xs text-slate-500">Times are in your local time zone ({localTimeZoneName()}).</p>

      <div>
        <label htmlFor="load-weight" className="field-label">Truck load weight (lbs)</label>
        <div className="relative">
          <Weight aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input id="load-weight" type="number" inputMode="numeric" min="1" step="100" className="field-input pl-9" value={values.loadWeight} aria-invalid={!!errors.loadWeight} onChange={(e) => set({ loadWeight: e.target.value })} />
        </div>
        {errors.loadWeight && <p className="field-error">{errors.loadWeight}</p>}
      </div>

      <div>
        <label htmlFor="vehicle-mode" className="field-label">Vehicle type (routing mode)</label>
        <select id="vehicle-mode" className="field-input" value={values.vehicleMode} aria-invalid={!!errors.vehicleMode} onChange={(e) => set({ vehicleMode: e.target.value })}>
          {VEHICLE_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        {errors.vehicleMode && <p className="field-error">{errors.vehicleMode}</p>}
      </div>

      <fieldset>
        <legend className="field-label flex items-center gap-1.5"><Gauge aria-hidden className="h-3.5 w-3.5" />Weather checkpoint interval</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">
          {CHECKPOINT_INTERVALS.map((n) => (
            <label key={n} className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal-700 ${Number(values.interval) === n ? 'border-teal-brand bg-teal-50 text-teal-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              <input type="radio" name="interval" value={n} className="sr-only" checked={Number(values.interval) === n} onChange={() => set({ interval: n })} />
              {n} mi
            </label>
          ))}
        </div>
        {errors.interval && <p className="field-error">{errors.interval}</p>}
      </fieldset>

      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5 text-sm">
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-teal-700" checked={values.includeStops} onChange={(e) => set({ includeStops: e.target.checked })} />
        <span>
          <span className="font-medium text-slate-800">Include rest breaks &amp; fuel stops</span>
          <span className="block text-xs text-slate-500">Simulates US hours-of-service breaks and fuel stops; delays ETAs and the weather checked after each stop. A planning aid, not a compliance tool.</span>
        </span>
      </label>

      <button type="submit" disabled={isLoading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-70">
        {isLoading ? <><Spinner /> Analyzing routes…</> : <><RouteIcon aria-hidden className="h-4 w-4" /> Analyze Routes</>}
      </button>
    </form>
  )
}

export default memo(RouteForm)
