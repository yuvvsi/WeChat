package com.mychatapp.chat_backend.controller;

import com.mychatapp.chat_backend.model.ChatMessage;
import com.mychatapp.chat_backend.model.ChatMessage.MessageType;
import com.mychatapp.chat_backend.service.ChatMessageService;
import com.mychatapp.chat_backend.service.ChatRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatMessageService chatMessageService;
    private final ChatRoomService chatRoomService;

    // Group message — client sends to /app/chat.sendMessage
    // Server broadcasts to /topic/chat/{roomId}
    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload ChatMessage message, Principal principal) {
        message.setSenderUsername(principal.getName());
        message.setType(MessageType.CHAT);

        // ensure room exists
        chatRoomService.getOrCreateRoom(message.getRoomId());

        // persist to MongoDB
        ChatMessage saved = chatMessageService.save(message);

        // broadcast to everyone subscribed to this room
        messagingTemplate.convertAndSend(
                "/topic/chat/" + message.getRoomId(), saved);
    }

    // User joins a room — client sends to /app/chat.join
    @MessageMapping("/chat.join")
    public void joinRoom(@Payload ChatMessage message, Principal principal,
                         SimpMessageHeaderAccessor headerAccessor) {
        String username = principal.getName();
        message.setSenderUsername(username);
        message.setType(MessageType.JOIN);
        message.setContent(username + " joined the room");

        // add to room participants
        chatRoomService.getOrCreateRoom(message.getRoomId());
        chatRoomService.addParticipant(message.getRoomId(), username);

        // store in websocket session for disconnect handling
        headerAccessor.getSessionAttributes().put("username", username);
        headerAccessor.getSessionAttributes().put("roomId", message.getRoomId());

        ChatMessage saved = chatMessageService.save(message);

        // notify everyone in the room
        messagingTemplate.convertAndSend(
                "/topic/chat/" + message.getRoomId(), saved);
    }

    // Private message — client sends to /app/chat.private
    // Only delivered to the specific recipient
    @MessageMapping("/chat.private")
    public void sendPrivateMessage(@Payload ChatMessage message, Principal principal) {
        String senderUsername = principal.getName();
        message.setSenderUsername(senderUsername);
        message.setType(MessageType.CHAT);

        // get or create private room between these two users
        String roomId = chatRoomService.generatePrivateRoomId(
                senderUsername, message.getRecipientUsername());
        message.setRoomId(roomId);

        ChatMessage saved = chatMessageService.save(message);

        // send to recipient's private queue
        messagingTemplate.convertAndSendToUser(
                message.getRecipientUsername(),
                "/queue/private",
                saved);

        // also send back to sender so they see their own message
        messagingTemplate.convertAndSendToUser(
                senderUsername,
                "/queue/private",
                saved);
    }
}
