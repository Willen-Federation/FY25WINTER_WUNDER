import { parseItineraryMarkdown } from './src/lib/itinerary'

console.log('--- Testing JAL Snippet ---')

const md = `
## 6:00 集合
羽田空港第一ターミナル JAL999

## Day 1 Plan
- Intro
`

// Day 1 = 3/17
const items = parseItineraryMarkdown(md, 1)

items.forEach((item, i) => {
    console.log(`[${i}] Title: "${item.title}"`)
    console.log(`    Time: ${item.startTime ? item.startTime.toISOString() : 'null'} - ${item.endTime ? item.endTime.toISOString() : 'null'}`)
    console.log(`    Content: "${item.content.replace(/\n/g, '\\n')}"`)
})

if (items.length > 0 && items[0].title === '集合' && items[0].content.includes('JAL999')) {
    console.log('SUCCESS: Parsed correctly')
} else {
    console.log('FAILURE: Parse failed')
}
