import dayjs from 'dayjs'

export function formatMoney(amount: number): string {
  const fixed = amount.toFixed(2)
  const parts = fixed.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `¥${parts.join('.')}`
}

export function formatDate(dateStr: string): string {
  const d = dayjs(dateStr)
  const today = dayjs().format('YYYY-MM-DD')
  const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

  if (dateStr === today) return '今天'
  if (dateStr === yesterday) return '昨天'

  return d.format('MM月DD日')
}

export function getCurrentMonth(): string {
  return dayjs().format('YYYY-MM')
}

export function getMonthRange(month: string): { start: string; end: string } {
  const start = dayjs(month + '-01')
  const end = start.endOf('month')
  return {
    start: start.format('YYYY-MM-DD'),
    end: end.format('YYYY-MM-DD'),
  }
}

export function prevMonth(month: string): string {
  return dayjs(month + '-01').subtract(1, 'month').format('YYYY-MM')
}

export function nextMonth(month: string): string {
  return dayjs(month + '-01').add(1, 'month').format('YYYY-MM')
}
