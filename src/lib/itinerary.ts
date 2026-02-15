
import { addDays, parse, set } from 'date-fns'

const TRIP_START_DATE = process.env.TRIP_START_DATE || '2026-02-14'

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

    // Regex for "## HH:MM Title" or "## HH:MM-HH:MM Title"
    // Supports:
    // ## 12:00 Lunch
    // ## 12:00-13:00 Lunch
    const timeRegex = /^##\s+(\d{1,2}:\d{2})(?:-(\d{1,2}:\d{2}))?\s+(.*)$/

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

            // Format date string YYYY-MM-DD
            // baseDate is 00:00 UTC. formatting it in local time might be risky if server is not UTC/JST.
            // But assume baseDate is correct "date" object.
            // Actually, we can just use the raw date string from baseDate.

            // Safer way:
            const dateStr = baseDate.toISOString().split('T')[0]

            // Construct ISO string with JST offset
            const formatTime = (timeStr: string) => {
                const parts = timeStr.split(':')
                const h = parts[0].padStart(2, '0')
                const m = parts[1]
                return `${dateStr}T${h}:${m}:00+09:00`
            }

            const startDate = new Date(formatTime(startStr))
            let endDate: Date | null = null

            if (endStr) {
                endDate = new Date(formatTime(endStr))
            }

            currentItem = {
                startTime: startDate,
                endTime: endDate,
                title: title.trim(),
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
