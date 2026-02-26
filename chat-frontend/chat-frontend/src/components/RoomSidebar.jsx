import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function RoomSidebar({
                                        rooms, currentRoom, currentDM,
                                        dmList, onlineUsers, onSwitch, onOpenDM,
                                        onSearchUsers, connected
                                    }) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [showDMInput, setShowDMInput] = useState(false)
    const [dmQuery, setDmQuery] = useState('')
    const [searchResults, setSearchResults] = useState([])
    const [searching, setSearching] = useState(false)

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const handleSearch = async (e) => {
        const query = e.target.value
        setDmQuery(query)
        if (query.trim().length < 1) {
            setSearchResults([])
            return
        }
        setSearching(true)
        const results = await onSearchUsers(query)
        setSearchResults(results)
        setSearching(false)
    }

    const handleSelectDM = (username) => {
        onOpenDM(username)
        setShowDMInput(false)
        setDmQuery('')
        setSearchResults([])
    }

    return (
        <div style={styles.sidebar}>
            <div style={styles.appHeader}>
                <span style={styles.appLogo}>⬡</span>
                <span style={styles.appName}>HexChat</span>
                <div style={{
                    ...styles.statusDot,
                    background: connected ? 'var(--accent)' : 'var(--danger)'
                }} />
            </div>

            <div style={styles.scrollArea}>
                {/* Rooms */}
                <div style={styles.section}>
                    <p style={{ ...styles.sectionLabel, padding: '0 8px', marginBottom: '8px' }}>
                        Rooms
                    </p>
                    {rooms.map(room => (
                        <button
                            key={room}
                            onClick={() => onSwitch(room)}
                            style={{
                                ...styles.navBtn,
                                background: currentRoom === room ? 'var(--accent-dim)' : 'transparent',
                                color: currentRoom === room ? 'var(--accent)' : 'var(--text-secondary)',
                                borderLeft: currentRoom === room
                                    ? '2px solid var(--accent)'
                                    : '2px solid transparent',
                            }}
                        >
                            # {room}
                        </button>
                    ))}
                </div>

                {/* DMs */}
                <div style={styles.section}>
                    <div style={styles.sectionHeader}>
                        <p style={styles.sectionLabel}>Direct Messages</p>
                        <button
                            style={styles.addBtn}
                            onClick={() => setShowDMInput(prev => !prev)}
                            title="New DM"
                        >
                            +
                        </button>
                    </div>

                    {showDMInput && (
                        <div style={styles.dmSearch}>
                            <input
                                value={dmQuery}
                                onChange={handleSearch}
                                placeholder="Search username..."
                                style={styles.dmInput}
                                autoFocus
                            />
                            {searching && <p style={styles.searchHint}>Searching...</p>}
                            {searchResults.map(username => (
                                <button
                                    key={username}
                                    onClick={() => handleSelectDM(username)}
                                    style={styles.searchResult}
                                >
                                    <div style={styles.resultAvatar}>
                                        {username[0].toUpperCase()}
                                    </div>
                                    {username}
                                </button>
                            ))}
                            {!searching && dmQuery && searchResults.length === 0 && (
                                <p style={styles.searchHint}>No users found</p>
                            )}
                        </div>
                    )}

                    {dmList.map(username => (
                        <button
                            key={username}
                            onClick={() => onOpenDM(username)}
                            style={{
                                ...styles.navBtn,
                                background: currentDM === username ? 'var(--accent-dim)' : 'transparent',
                                color: currentDM === username ? 'var(--accent)' : 'var(--text-secondary)',
                                borderLeft: currentDM === username
                                    ? '2px solid var(--accent)'
                                    : '2px solid transparent',
                            }}
                        >
                            <div style={styles.dmAvatarWrapper}>
                                <div style={styles.dmAvatar}>
                                    {username[0].toUpperCase()}
                                </div>
                                <div style={{
                                    ...styles.onlineDot,
                                    background: onlineUsers.includes(username)
                                        ? 'var(--accent)'
                                        : 'var(--text-muted)'
                                }} />
                            </div>
                            <span style={{ flex: 1 }}>{username}</span>
                        </button>
                    ))}

                    {dmList.length === 0 && !showDMInput && (
                        <p style={styles.emptyDM}>No conversations yet</p>
                    )}
                </div>
            </div>

            {/* User footer */}
            <div style={styles.userFooter}>
                <div style={styles.userInfo}>
                    <div style={styles.avatar}>
                        {user?.username?.[0]?.toUpperCase()}
                    </div>
                    <div style={styles.userText}>
                        <p style={styles.username}>{user?.username}</p>
                        <p style={styles.userEmail}>{user?.email}</p>
                    </div>
                </div>
                <button onClick={handleLogout} style={styles.logoutBtn}>
                    Exit
                </button>
            </div>
        </div>
    )
}

const styles = {
    sidebar: {
        width: '240px',
        minWidth: '240px',
        height: '100vh',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
    },
    appHeader: {
        padding: '20px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    appLogo: {
        fontSize: '20px',
        color: 'var(--accent)',
    },
    appName: {
        fontFamily: 'var(--font-mono)',
        fontWeight: '700',
        fontSize: '15px',
        color: 'var(--text-primary)',
        flex: 1,
    },
    statusDot: {
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        transition: 'background 0.3s',
    },
    scrollArea: {
        flex: 1,
        overflowY: 'auto',
        padding: '8px',
    },
    section: {
        marginBottom: '24px',
    },
    sectionHeader: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 8px',
        marginBottom: '8px',
    },
    sectionLabel: {
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
    },
    addBtn: {
        background: 'transparent',
        border: 'none',
        color: 'var(--text-muted)',
        fontSize: '18px',
        cursor: 'pointer',
        lineHeight: 1,
        padding: '0 4px',
    },
    navBtn: {
        width: '100%',
        padding: '8px 12px',
        border: 'none',
        borderRadius: 'var(--radius-sm)',
        cursor: 'pointer',
        textAlign: 'left',
        fontSize: '14px',
        fontFamily: 'var(--font-sans)',
        transition: 'all 0.15s',
        marginBottom: '2px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    dmAvatarWrapper: {
        position: 'relative',
        width: '22px',
        height: '22px',
        minWidth: '22px',
    },
    dmAvatar: {
        width: '22px',
        height: '22px',
        borderRadius: '50%',
        background: 'var(--bg-hover)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--text-secondary)',
    },
    onlineDot: {
        position: 'absolute',
        bottom: '-1px',
        right: '-1px',
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        border: '1.5px solid var(--bg-secondary)',
    },
    dmSearch: {
        padding: '8px',
        background: 'var(--bg-tertiary)',
        borderRadius: 'var(--radius-sm)',
        marginBottom: '8px',
        border: '1px solid var(--border)',
    },
    dmInput: {
        width: '100%',
        background: 'transparent',
        border: 'none',
        borderBottom: '1px solid var(--border)',
        color: 'var(--text-primary)',
        fontSize: '13px',
        fontFamily: 'var(--font-sans)',
        padding: '4px 0 8px',
        outline: 'none',
        marginBottom: '8px',
    },
    searchResult: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 4px',
        background: 'transparent',
        border: 'none',
        borderRadius: 'var(--radius-sm)',
        cursor: 'pointer',
        color: 'var(--text-primary)',
        fontSize: '13px',
        fontFamily: 'var(--font-sans)',
    },
    resultAvatar: {
        width: '24px',
        height: '24px',
        minWidth: '24px',
        borderRadius: '50%',
        background: 'var(--accent-dim)',
        border: '1px solid var(--accent-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--accent)',
    },
    searchHint: {
        fontSize: '12px',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        padding: '4px',
    },
    emptyDM: {
        fontSize: '12px',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        padding: '4px 12px',
    },
    userFooter: {
        padding: '16px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
    },
    userInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        overflow: 'hidden',
    },
    userText: {
        overflow: 'hidden',
    },
    avatar: {
        width: '32px',
        height: '32px',
        minWidth: '32px',
        borderRadius: '50%',
        background: 'var(--accent-dim)',
        border: '1px solid var(--accent-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: '13px',
        fontWeight: '700',
        color: 'var(--accent)',
    },
    username: {
        fontSize: '13px',
        fontWeight: '600',
        color: 'var(--text-primary)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    userEmail: {
        fontSize: '11px',
        color: 'var(--text-muted)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    logoutBtn: {
        background: 'transparent',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        color: 'var(--text-secondary)',
        padding: '5px 10px',
        fontSize: '12px',
        fontFamily: 'var(--font-mono)',
        cursor: 'pointer',
    }
}