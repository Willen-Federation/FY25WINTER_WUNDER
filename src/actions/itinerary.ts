'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { parseItineraryMarkdown } from '@/lib/itinerary'
import { revalidatePath } from 'next/cache'

export async function saveItineraryAction(day: number, markdown: string) {
    console.log('[ServerAction] Saving itinerary for day:', day)
    const session = await getSession()
    if (!session) {
        return { error: 'Unauthorized' }
    }

    // Verify user exists in DB to prevent FK constraint error
    const user = await prisma.user.findUnique({
        where: { id: session.id }
    })

    if (!user) {
        return { error: 'User record not found. Please log out and log in again.' }
    }

    const parsedItems = parseItineraryMarkdown(markdown, day)

    try {
        await prisma.$transaction(async (tx) => {
            // 1. Upsert ItineraryDay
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
    } catch (err: any) {
        console.error('[saveItineraryAction] Error:', err)
        return { error: `Failed to save: ${err.message || JSON.stringify(err)}` }
    }
}
