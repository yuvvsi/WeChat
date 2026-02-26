import { useEffect, useRef, useState, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import api from '../api/axios'

export default function useChat(user, token) {
    const [messages, setMessages] = useState([])
    const [connected, setConnected] = useState(false)
    const [currentRoom, setCurrentRoom] = useState('general')
    const [currentDM, setCurrentDM] = useState(null)
    const [onlineUsers, setOnlineUsers] = useState([])
    const [dmList, setDmList] = useState([])

    const [rooms] = useState(['general', 'tech', 'random'])
    const clientRef = useRef(null)
    const currentRoomRef = useRef(currentRoom)
    const currentDMRef = useRef(currentDM)
    const isConnectingRef = useRef(false)
    const subscriptionsRef = useRef({})

    useEffect(() => { currentRoomRef.current = currentRoom }, [currentRoom])
    useEffect(() => { currentDMRef.current = currentDM }, [currentDM])

    // load dmList from MongoDB when user is available
    useEffect(() => {
        if (!user?.username) return
        api.get('/api/chat/dm/list').then(res => {
            setDmList(res.data)
        }).catch(err => console.error('Failed to load DM list', err))
    }, [user?.username])

    const loadHistory = useCallback(async (roomId) => {
        try {
            const res = await api.get(`/api/chat/history/${roomId}`)
            setMessages(res.data)
        } catch (err) {
            console.error('Failed to load history', err)
        }
    }, [])

    useEffect(() => {
        if (!token || isConnectingRef.current) return
        isConnectingRef.current = true

        const client = new Client({
            webSocketFactory: () => new SockJS(`${import.meta.env.VITE_API_BASE_URL}/ws?token=${token}`),
            reconnectDelay: 5000,

            onConnect: () => {
                setConnected(true)

                if (subscriptionsRef.current.room) subscriptionsRef.current.room.unsubscribe()
                if (subscriptionsRef.current.private) subscriptionsRef.current.private.unsubscribe()
                if (subscriptionsRef.current.status) subscriptionsRef.current.status.unsubscribe()

                subscriptionsRef.current.room = client.subscribe(
                    `/topic/chat/${currentRoomRef.current}`, (message) => {
                        const body = JSON.parse(message.body)
                        setMessages(prev => [...prev, body])
                    })

                subscriptionsRef.current.private = client.subscribe(
                    `/user/queue/private`, (message) => {
                        const body = JSON.parse(message.body)

                        const otherUser = body.senderUsername === user.username
                            ? body.recipientUsername
                            : body.senderUsername

                        setDmList(prev => {
                            if (prev.includes(otherUser)) return prev
                            api.post(`/api/chat/dm/add/${otherUser}`).catch(console.error)
                            return [...prev, otherUser]
                        })

                        if (currentDMRef.current === otherUser) {
                            setMessages(prev => [...prev, body])
                        }
                    })

                subscriptionsRef.current.status = client.subscribe(
                    `/topic/status`, (message) => {
                        const body = JSON.parse(message.body)
                        setOnlineUsers(prev => {
                            if (body.online) {
                                return prev.includes(body.username) ? prev : [...prev, body.username]
                            } else {
                                return prev.filter(u => u !== body.username)
                            }
                        })
                    })

                api.get('/api/chat/users/online').then(res => {
                    setOnlineUsers(res.data)
                })

                client.publish({
                    destination: '/app/chat.join',
                    body: JSON.stringify({
                        senderUsername: user.username,
                        roomId: currentRoomRef.current,
                        type: 'JOIN'
                    })
                })
            },

            onDisconnect: () => {
                setConnected(false)
                isConnectingRef.current = false
            },
            onStompError: (frame) => console.error('STOMP error', frame),
        })

        client.activate()
        clientRef.current = client
        loadHistory(currentRoomRef.current)

        return () => {
            client.deactivate()
            isConnectingRef.current = false
        }
    }, [token])

    const switchRoom = useCallback(async (roomId) => {
        if (!clientRef.current?.connected || roomId === currentRoom) return

        if (subscriptionsRef.current.room) {
            subscriptionsRef.current.room.unsubscribe()
        }

        setCurrentRoom(roomId)
        setCurrentDM(null)
        setMessages([])
        await loadHistory(roomId)

        subscriptionsRef.current.room = clientRef.current.subscribe(
            `/topic/chat/${roomId}`, (message) => {
                const body = JSON.parse(message.body)
                if (currentRoomRef.current === roomId) {
                    setMessages(prev => [...prev, body])
                }
            })

        clientRef.current.publish({
            destination: '/app/chat.join',
            body: JSON.stringify({
                senderUsername: user.username,
                roomId,
                type: 'JOIN'
            })
        })
    }, [currentRoom, loadHistory, user])

    const openDM = useCallback(async (username) => {
        if (username === currentDM) return

        const roomId = user.username.localeCompare(username) < 0
            ? `${user.username}_${username}`
            : `${username}_${user.username}`

        setCurrentDM(username)
        setCurrentRoom(null)
        setMessages([])

        setDmList(prev => {
            if (prev.includes(username)) return prev
            api.post(`/api/chat/dm/add/${username}`).catch(console.error)
            return [...prev, username]
        })

        await loadHistory(roomId)
    }, [currentDM, user, loadHistory])

    const sendMessage = useCallback((content) => {
        if (!clientRef.current?.connected || !content.trim()) return

        clientRef.current.publish({
            destination: '/app/chat.sendMessage',
            body: JSON.stringify({
                content,
                senderUsername: user.username,
                roomId: currentRoom,
                type: 'CHAT'
            })
        })
    }, [currentRoom, user])

    const sendPrivateMessage = useCallback((content, recipientUsername) => {
        if (!clientRef.current?.connected || !content.trim()) return

        clientRef.current.publish({
            destination: '/app/chat.private',
            body: JSON.stringify({
                content,
                senderUsername: user.username,
                recipientUsername,
                type: 'CHAT'
            })
        })
    }, [user])

    const searchUsers = useCallback(async (query) => {
        if (!query.trim()) return []
        try {
            const res = await api.get(`/api/chat/users/search?query=${query}`)
            return res.data
        } catch (err) {
            console.error('Search failed', err)
            return []
        }
    }, [])

    return {
        messages,
        connected,
        currentRoom,
        currentDM,
        dmList,
        onlineUsers,
        rooms,
        sendMessage,
        sendPrivateMessage,
        switchRoom,
        openDM,
        searchUsers,
    }
}