// The week shown in both agendas: seven days, cut in half hours from 8:00 to 22:00.
const START_HOUR = 8
const END_HOUR = 22
export const SLOT_COUNT = (END_HOUR - START_HOUR) * 2

export function getMonday(d: Date) {
  const date = new Date(d)
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7))
  date.setHours(0, 0, 0, 0)
  return date
}
export function addDays(d: Date, n: number) {
  const date = new Date(d)
  date.setDate(date.getDate() + n)
  return date
}
export function weekDays(weekStart: Date) {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
}
export function slotStart(day: Date, slot: number) {
  const d = new Date(day)
  d.setHours(START_HOUR + Math.floor(slot / 2), (slot % 2) * 30, 0, 0)
  return d
}
export function slotKey(day: Date, slot: number) {
  return `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}-${slot}`
}
export function formatSlot(slot: number) {
  return `${String(START_HOUR + Math.floor(slot / 2)).padStart(2, '0')}:${slot % 2 ? '30' : '00'}`
}
export function formatDay(day: Date) {
  return day.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}
export function formatWeek(weekStart: Date) {
  const end = addDays(weekStart, 6)
  const from = weekStart.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: weekStart.getMonth() === end.getMonth() ? undefined : 'long',
  })
  return `Du ${from} au ${end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
}
