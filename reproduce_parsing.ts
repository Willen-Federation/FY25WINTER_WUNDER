import { getTripDate } from './src/lib/itinerary'
import { parse } from 'date-fns'

function parseItineraryMarkdownTest(markdown: string, day: number) {
    const lines = markdown.split('\n')
    const items: any[] = []
    let currentItem: any = null

    // New Regex: Optional time
    const timeRegex = /^##\s+(?:(\d{1,2}:\d{2})(?:-(\d{1,2}:\d{2}))?\s+)?(.*)$/
    const baseDate = getTripDate(day) // 2026-03-17

    // Helper to format time (same as in lib/itinerary.ts)
    const dateStr = baseDate.toISOString().split('T')[0]
    const formatTime = (timeStr: string) => {
        const parts = timeStr.split(':')
        const h = parts[0].padStart(2, '0')
        const m = parts[1]
        return `${dateStr}T${h}:${m}:00+09:00`
    }

    for (const line of lines) {
        const match = line.match(timeRegex)
        if (match) {
            if (currentItem) {
                currentItem.content = currentItem.content.trim()
                items.push(currentItem)
            }

            const [_, startStr, endStr, title] = match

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
                title: title.trim(),
                content: ''
            }
        } else {
            if (currentItem) {
                currentItem.content += line + '\n'
            }
        }
    }
    if (currentItem) {
        currentItem.content = currentItem.content.trim()
        items.push(currentItem)
    }
    return items
}


console.log('--- Testing New Regex Parsing ---')

const md = `
## Day 1 Plan
- Intro text

## 12:00 Lunch
- Eating
`

const items = parseItineraryMarkdownTest(md, 1)

items.forEach((item, i) => {
    console.log(`[${i}] Title: "${item.title}"`)
    console.log(`    Time: ${item.startTime ? item.startTime.toISOString() : 'null'} - ${item.endTime ? item.endTime.toISOString() : 'null'}`)
    console.log(`    Content: "${item.content.replace(/\n/g, '\\n')}"`)
})

