
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const passwordHash = await bcrypt.hash('password', 10)

    // 1. Create Users
    const admin = await prisma.user.upsert({
        where: { username: 'admin' },
        update: {
            passwordHash, // Update password even if exists (though we reset DB usually)
        },
        create: {
            username: 'admin',
            passwordHash,
            displayName: 'Admin User',
            role: 'ADMIN',
            iconUrl: '/avatars/admin.png', // Placeholder
        },
    })
    console.log('Admin user ensured: admin / password')

    const user1 = await prisma.user.upsert({
        where: { username: 'user1' },
        update: {},
        create: {
            username: 'user1',
            passwordHash,
            displayName: 'Alice Wonder',
            role: 'USER',
            iconUrl: '/avatars/alice.png', // Placeholder
        },
    })

    const user2 = await prisma.user.upsert({
        where: { username: 'user2' },
        update: {},
        create: {
            username: 'user2',
            passwordHash,
            displayName: 'Bob Builder',
            role: 'USER',
            iconUrl: '/avatars/bob.png', // Placeholder
        },
    })

    console.log({ admin, user1, user2 })

    // 2. Create Expenses
    // Admin paid for cabin rental
    const expense1 = await prisma.expense.create({
        data: {
            title: 'Cabin Rental',
            amount: 45000,
            category: '宿泊',
            payerId: admin.id,
            splits: {
                create: [
                    { userId: admin.id, amount: 15000 },
                    { userId: user1.id, amount: 15000 },
                    { userId: user2.id, amount: 15000 },
                ],
            },
        },
    })

    // Alice paid for groceries
    const expense2 = await prisma.expense.create({
        data: {
            title: 'Groceries',
            amount: 12000,
            category: '飲食',
            payerId: user1.id,
            splits: {
                create: [
                    { userId: admin.id, amount: 4000 },
                    { userId: user1.id, amount: 4000 },
                    { userId: user2.id, amount: 4000 },
                ],
            },
        },
    })

    // Bob paid for gas
    const expense3 = await prisma.expense.create({
        data: {
            title: 'Gas',
            amount: 5000,
            category: '交通',
            payerId: user2.id,
            splits: {
                create: [
                    { userId: admin.id, amount: 1666 },
                    { userId: user1.id, amount: 1667 }, // Adjusting for int division if needed
                    { userId: user2.id, amount: 1667 },
                ],
            },
        },
    })

    console.log({ expense1, expense2, expense3 })

    // 3. Create Itinerary Days & Items
    // 3. Create Itinerary Days & Items
    // Day 1: 3/17
    // Day 2: 3/18
    // Day 3: 3/19
    const day1Markdown = `## 6:00 集合
羽田空港第一ターミナル JAL999`

    await prisma.itineraryDay.upsert({
        where: { day: 1 },
        update: { markdown: day1Markdown },
        create: {
            day: 1,
            markdown: day1Markdown,
        },
    })

    // Clear existing items for day 1 to avoid dupes if re-seeding
    await prisma.itineraryItem.deleteMany({ where: { day: 1 } })

    // Add items for Day 1
    // 6:00 JST = previous day 21:00 UTC
    // Day 1 is 2026-03-17
    await prisma.itineraryItem.create({
        data: {
            day: 1,
            // 2026-03-17 06:00:00 JST -> 2026-03-16 21:00:00 UTC
            startTime: new Date('2026-03-16T21:00:00Z'),
            endTime: null,
            title: '集合',
            content: '羽田空港第一ターミナル JAL999',
            order: 0
        }
    })

    const days = [2, 3]
    for (const day of days) {
        await prisma.itineraryDay.upsert({
            where: { day },
            update: {},
            create: {
                day,
                markdown: `## Day ${day} Plan\n\n- Activity 1\n- Activity 2`,
            },
        })
    }

    console.log('Seeding finished.')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
