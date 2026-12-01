import dayjs from 'dayjs'
import 'dayjs/locale/fi'
import type { ShiftStatus } from './types'

export const statusLabels: Record<ShiftStatus, string> = {
  scheduled: 'Työvuoro',
  absent: 'Poissa',
  covered: 'Tuurattu',
  postponed: 'Siirretty',
  notifyClient: 'Ilmoitettava asiakkaalle',
}

export const formatDate = (date: string) => {
  return dayjs(date).locale('fi').format('dd D.M.')
}