import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import 'dayjs/locale/es'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(localizedFormat)
dayjs.locale('es')

const TIMEZONE_LIMA = 'America/Lima'

/** Fecha/hora en español, zona horaria de Lima (Perú). Acepta ISO u otros formatos que entienda dayjs. */
export function formatDate(iso: string) {
  const d = dayjs.utc(iso).tz(TIMEZONE_LIMA)
  if (!d.isValid()) return ''
  return d.format('L LT')
}

/** ISO UTC del instante actual (estado/API). La zona Lima solo aplica al mostrar con `formatDate`. */
export function nowUtcIso() {
  return dayjs.utc().toISOString()
}
