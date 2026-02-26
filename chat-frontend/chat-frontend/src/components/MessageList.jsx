import { useEffect, useRef } from 'react'

export default function MessageList({ messages, currentUser }) {
    const bottomRef = useRef(null)

    // auto scroll to bottom on new message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const formatTime = (timestamp) => {
        if (!timestamp) return ''
        const date = new Date(timestamp)
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    return (
        <div style={styles.container}>
            {messages.length === 0 && (
                <div style={styles.empty}>
                    <p style={styles.emptyText}>No messages yet. Say hello!</p>
                </div>
            )}

            {messages.filter(msg => msg.type === 'CHAT').map((msg, index) => {
                const isOwn = msg.senderUsername === currentUser
                const isSystem = msg.type === 'JOIN' || msg.type === 'LEAVE'

                if (isSystem) {
                    return (
                        <div key={index} style={styles.systemMsg}>
                            <span style={styles.systemText}>{msg.content}</span>
                        </div>
                    )
                }

                return (
                    <div
                        key={index}
                        style={{
                            ...styles.messageRow,
                            flexDirection: isOwn ? 'row-reverse' : 'row',
                        }}
                    >
                        {/* Avatar */}
                        {!isOwn && (
                            <div style={styles.avatar}>
                                {msg.senderUsername?.[0]?.toUpperCase()}
                            </div>
                        )}

                        <div style={{
                            ...styles.bubble,
                            background: isOwn ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
                            border: isOwn
                                ? '1px solid var(--accent-border)'
                                : '1px solid var(--border)',
                            alignItems: isOwn ? 'flex-end' : 'flex-start',
                        }}>
                            {!isOwn && (
                                <span style={styles.sender}>{msg.senderUsername}</span>
                            )}
                            <p style={styles.content}>{msg.content}</p>
                            <span style={styles.time}>{formatTime(msg.timestamp)}</span>
                        </div>
                    </div>
                )
            })}
            <div ref={bottomRef} />
        </div>
    )
}

const styles = {
    container: {
        flex: 1,
        overflowY: 'auto',
        padding: '24px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },
    empty: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        fontSize: '13px',
    },
    systemMsg: {
        display: 'flex',
        justifyContent: 'center',
        padding: '4px 0',
    },
    systemText: {
        fontSize: '12px',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        background: 'var(--bg-tertiary)',
        padding: '4px 12px',
        borderRadius: '20px',
        border: '1px solid var(--border)',
    },
    messageRow: {
        display: 'flex',
        alignItems: 'flex-end',
        gap: '10px',
    },
    avatar: {
        width: '30px',
        height: '30px',
        minWidth: '30px',
        borderRadius: '50%',
        background: 'var(--bg-hover)',
        border: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: '12px',
        color: 'var(--text-secondary)',
    },
    bubble: {
        maxWidth: '65%',
        padding: '10px 14px',
        borderRadius: 'var(--radius)',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
    },
    sender: {
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--accent)',
        fontWeight: '700',
    },
    content: {
        fontSize: '14px',
        color: 'var(--text-primary)',
        lineHeight: '1.5',
        wordBreak: 'break-word',
    },
    time: {
        fontSize: '10px',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
    },
}