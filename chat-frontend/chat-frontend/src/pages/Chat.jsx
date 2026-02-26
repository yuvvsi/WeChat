import { useAuth } from '../context/AuthContext'
import useChat from '../hooks/useChat'
import RoomSidebar from '../components/RoomSidebar'
import MessageList from '../components/MessageList'
import MessageInput from '../components/MessageInput'

export default function Chat() {
    const { user, token } = useAuth()
    const {
        messages, connected, currentRoom, currentDM,
        dmList, onlineUsers, rooms, sendMessage,
        sendPrivateMessage, switchRoom, openDM, searchUsers
    } = useChat(user, token)

    const handleSend = (content) => {
        if (currentDM) {
            sendPrivateMessage(content, currentDM)
        } else {
            sendMessage(content)
        }
    }

    const headerTitle = currentDM ? currentDM : `# ${currentRoom}`
    const headerSub = currentDM ? 'Direct Message' : 'Group Room'

    return (
        <div style={styles.layout}>
            <RoomSidebar
                rooms={rooms}
                currentRoom={currentRoom}
                currentDM={currentDM}
                dmList={dmList}
                onlineUsers={onlineUsers}
                onSwitch={switchRoom}
                onOpenDM={openDM}
                onSearchUsers={searchUsers}
                connected={connected}
            />

            <div style={styles.main}>
                <div style={styles.header}>
                    <div>
                        <h2 style={styles.roomName}>{headerTitle}</h2>
                        <p style={styles.roomSub}>
                            {headerSub}
                            {!currentDM && onlineUsers.length > 0 && (
                                <span style={{ color: 'var(--accent)', marginLeft: '8px' }}>
                  · {onlineUsers.length} online
                </span>
                            )}
                        </p>
                    </div>
                    <div style={{
                        ...styles.badge,
                        background: connected ? 'var(--accent-dim)' : 'rgba(255,77,77,0.15)',
                        color: connected ? 'var(--accent)' : 'var(--danger)',
                        border: connected ? '1px solid var(--accent-border)' : '1px solid rgba(255,77,77,0.3)',
                    }}>
                        {connected ? 'Live' : 'Offline'}
                    </div>
                </div>

                <MessageList messages={messages} currentUser={user?.username} />

                <MessageInput
                    onSend={handleSend}
                    connected={connected}
                    currentRoom={currentDM || currentRoom}
                    isDM={!!currentDM}
                />
            </div>
        </div>
    )
}

const styles = {
    layout: {
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--bg-primary)',
    },
    main: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    },
    header: {
        padding: '16px 20px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    roomName: {
        fontFamily: 'var(--font-mono)',
        fontSize: '16px',
        fontWeight: '700',
        color: 'var(--text-primary)',
    },
    roomSub: {
        fontSize: '12px',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        marginTop: '2px',
    },
    badge: {
        padding: '4px 12px',
        borderRadius: '20px',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        fontWeight: '700',
    }
}