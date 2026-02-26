import { useState } from 'react'

export default function MessageInput({ onSend, connected, currentRoom, isDM }) {
    const [message, setMessage] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!message.trim() || !connected) return
        onSend(message)
        setMessage('')
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit(e)
        }
    }

    return (
        <div style={styles.container}>
            <form onSubmit={handleSubmit} style={styles.form}>
                <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                        !connected ? 'Connecting...' :
                            isDM ? `Message ${currentRoom}` :
                                `Message #${currentRoom}`
                    }
                    style={styles.input}
                    disabled={!connected}
                />
                <button
                    type="submit"
                    disabled={!connected || !message.trim()}
                    style={{
                        ...styles.button,
                        opacity: (!connected || !message.trim()) ? 0.4 : 1,
                        cursor: (!connected || !message.trim()) ? 'not-allowed' : 'pointer',
                    }}
                >
                    Send
                </button>
            </form>
        </div>
    )
}

const styles = {
    container: {
        padding: '16px 20px',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
    },
    form: {
        display: 'flex',
        gap: '10px',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        background: 'var(--bg-tertiary)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: '12px 16px',
        color: 'var(--text-primary)',
        fontSize: '14px',
        fontFamily: 'var(--font-sans)',
        outline: 'none',
        transition: 'border-color 0.2s',
    },
    button: {
        background: 'var(--accent)',
        color: '#000',
        border: 'none',
        borderRadius: 'var(--radius-sm)',
        padding: '12px 20px',
        fontSize: '13px',
        fontFamily: 'var(--font-mono)',
        fontWeight: '700',
        transition: 'opacity 0.2s',
    },
}