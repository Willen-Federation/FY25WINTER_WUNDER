'use client'

import { useEffect, useState } from 'react'
import { format, intervalToDuration } from 'date-fns'

interface Props {
    startTime: Date
}

export default function NextEventTimer({ startTime }: Props) {
    const [now, setNow] = useState<Date | null>(null)

    useEffect(() => {
        setNow(new Date())
        const timer = setInterval(() => {
            setNow(new Date())
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    const eventTime = new Date(startTime)
    const timeStr = format(eventTime, 'MM/dd HH:mm')

    if (!now) {
        return (
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>
                {timeStr} <span style={{ margin: '0 5px', color: '#ccc' }}>|</span> <span style={{ color: '#ef4444' }}>計算中...</span>
            </div>
        )
    }

    const diff = eventTime.getTime() - now.getTime()
    const isPast = diff < 0

    const days = Math.floor(Math.abs(diff) / (1000 * 60 * 60 * 24))
    const hours = Math.floor((Math.abs(diff) % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((Math.abs(diff) % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((Math.abs(diff) % (1000 * 60)) / 1000)

    const parts = []
    if (days > 0) parts.push(`${days}日`)
    if (hours > 0) parts.push(`${hours}時間`)
    if (minutes > 0) parts.push(`${minutes}分`)
    parts.push(`${seconds}秒`)

    const countdownText = isPast ? '終了' : `あと ${parts.join('')}`

    return (
        <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>
            {timeStr} <span style={{ margin: '0 5px', color: '#ccc' }}>|</span> <span style={{ color: '#ef4444' }}>{countdownText}</span>
        </div>
    )
}
