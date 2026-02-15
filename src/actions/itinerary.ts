'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { parseItineraryMarkdown } from '@/lib/itinerary'
import { revalidatePath } from 'next/cache'

export async function saveItineraryAction(day: number, markdown: string) {
    console.log(`[saveItineraryAction] Starting save for Day ${day}`)
    console.log(`[saveItineraryAction] Markdown length: ${markdown.length}`)

    const session = await getSession()
    if (!session) {
        console.log('[saveItineraryAction] Unauthorized: No session')
        return { error: 'Unauthorized' }
    }
    console.log(`[saveItineraryAction] User: ${session.username}`)

    const parsedItems = parseItineraryMarkdown(markdown, day)
    console.log(`[saveItineraryAction] Parsed ${parsedItems.length} items`)

    try {
        await prisma.$transaction(async (tx) => {
            // 1. Upsert ItineraryDay
            console.log('[saveItineraryAction] Upserting ItineraryDay')
            await tx.itineraryDay.upsert({
                where: { day },
                update: {
                    markdown,
                    lastEditorId: session.id,
                },
                create: {
                    day,
                    markdown,
                    lastEditorId: session.id,
                }
            })

            // 2. Delete existing items for this day
            await tx.itineraryItem.deleteMany({
                where: { day }
            })

            // 3. Create new items
            if (parsedItems.length > 0) {
                await tx.itineraryItem.createMany({
                    data: parsedItems.map((item, index) => ({
                        day,
                        startTime: item.startTime,
                        endTime: item.endTime,
                        title: item.title,
                        content: item.content,
                        order: index
                    }))
                })
            }
        })

        revalidatePath('/itinerary')
        revalidatePath('/')
        return { success: true }
    } catch (err) {
        console.error(err)
        return { error: 'Failed to save' }
    }
}
