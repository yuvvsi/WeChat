package com.mychatapp.chat_backend.config;

import com.mychatapp.chat_backend.model.ChatMessage;
import com.mychatapp.chat_backend.model.ChatMessage.MessageType;
import com.mychatapp.chat_backend.service.ChatMessageService;
import com.mychatapp.chat_backend.service.ChatRoomService;
import com.mychatapp.chat_backend.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketEventListener {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatMessageService chatMessageService;
    private final ChatRoomService chatRoomService;
    private final UserService userService;

    @EventListener
    public void handleWebSocketConnect(SessionConnectedEvent event) {
        var headerAccessor = org.springframework.messaging.simp.stomp.StompHeaderAccessor
                .wrap(event.getMessage());

        // principal is set by our StompAuthChannelInterceptor
        if (event.getUser() != null) {
            String username = event.getUser().getName();
            userService.setUserOnline(username);
            log.info("User connected: {}", username);

            // broadcast online status to everyone
            messagingTemplate.convertAndSend("/topic/status",
                    new StatusMessage(username, true));
        }
    }

    @EventListener
    public void handleWebSocketDisconnect(SessionDisconnectEvent event) {
        var headerAccessor = org.springframework.messaging.simp.stomp.StompHeaderAccessor
                .wrap(event.getMessage());

        var sessionAttributes = headerAccessor.getSessionAttributes();
        if (sessionAttributes == null) return;

        String username = (String) sessionAttributes.get("username");
        String roomId = (String) sessionAttributes.get("roomId");

        if (username == null) return;

        log.info("User disconnected: {}", username);

        userService.setUserOffline(username);

        // broadcast offline status to everyone
        messagingTemplate.convertAndSend("/topic/status",
                new StatusMessage(username, false));

        if (roomId == null) return;

        chatRoomService.removeParticipant(roomId, username);

        ChatMessage leaveMessage = ChatMessage.builder()
                .type(MessageType.LEAVE)
                .senderUsername(username)
                .roomId(roomId)
                .content(username + " left the room")
                .build();

        chatMessageService.save(leaveMessage);
        messagingTemplate.convertAndSend("/topic/chat/" + roomId, leaveMessage);
    }

    // simple record to broadcast status changes
    public record StatusMessage(String username, boolean online) {}
}