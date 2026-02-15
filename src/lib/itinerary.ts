
import { addDays, parse, set } from 'date-fns'

const TRIP_START_DATE = process.env.TRIP_START_DATE || '2026-03-17'

export interface ParsedItem {
    startTime: Date | null
    endTime: Date | null
    title: string
    content: string
}

export function getTripDate(day: number): Date {
    // Day 1 = Start Date (0 days added)
    // Day 2 = Start Date + 1
    const start = new Date(TRIP_START_DATE)
    return addDays(start, day - 1)
}

export function parseItineraryMarkdown(markdown: string, day: number): ParsedItem[] {
    const lines = markdown.split('\n')
    const items: ParsedItem[] = []

    let currentItem: ParsedItem | null = null

    // Regex for "## [HH:MM[-HH:MM]] Title"
    // Supports:
    // ## 12:00 Lunch
    // ## 12:00-13:00 Lunch
    // ## Day 1 Plan (no time)
    const timeRegex = /^##\s+(?:(\d{1,2}:\d{2})(?:-(\d{1,2}:\d{2}))?\s+)?(.*)$/

    const baseDate = getTripDate(day)

    for (const line of lines) {
        const match = line.match(timeRegex)
        if (match) {
            // Save previous item
            if (currentItem) {
                currentItem.content = currentItem.content.trim()
                items.push(currentItem)
            }

            const [_, startStr, endStr, title] = match

            const dateStr = baseDate.toISOString().split('T')[0]

            // Construct ISO string with JST offset
            const formatTime = (timeStr: string) => {
                const parts = timeStr.split(':')
                const h = parts[0].padStart(2, '0')
                const m = parts[1]
                return `${dateStr}T${h}:${m}:00+09:00`
            }

            let startDate: Date | null = null
            let endDate: Date | null = null

            if (startStr) {
                startDate = new Date(formatTime(startStr))
            }
            if (endStr) {
                endDate = new Date(formatTime(endStr))
            }

            currentItem = {
                startTime: startDate,
                endTime: endDate,
                title: title ? title.trim() : '', // title capture group is now at index 3
                content: ''
            }
        } else {
            if (currentItem) {
                currentItem.content += line + '\n'
            }
        }
    }

    // Push last item
    if (currentItem) {
        currentItem.content = currentItem.content.trim()
        items.push(currentItem)
    }

    return items
}
