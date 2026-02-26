package com.mychatapp.chat_backend.service;

import com.mychatapp.chat_backend.model.ChatRoom;
import com.mychatapp.chat_backend.repository.ChatRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChatRoomService {

    private final ChatRoomRepository chatRoomRepository;

    // Get or create a group room
    public ChatRoom getOrCreateRoom(String roomName) {
        return chatRoomRepository.findByRoomId(roomName)
                .orElseGet(() -> createRoom(roomName, false));
    }

    // Get or create a private room between two users
    // Room ID is always sorted alphabetically so "john_jane" == "jane_john"
    public ChatRoom getOrCreatePrivateRoom(String usernameA, String usernameB) {
        String roomId = generatePrivateRoomId(usernameA, usernameB);
        return chatRoomRepository.findByRoomId(roomId)
                .orElseGet(() -> {
                    ChatRoom room = createRoom(roomId, true);
                    room.getParticipants().add(usernameA);
                    room.getParticipants().add(usernameB);
                    return chatRoomRepository.save(room);
                });
    }

    public String generatePrivateRoomId(String usernameA, String usernameB) {
        // Sort alphabetically so order doesn't matter
        return usernameA.compareTo(usernameB) < 0
                ? usernameA + "_" + usernameB
                : usernameB + "_" + usernameA;
    }

    public void addParticipant(String roomId, String username) {
        chatRoomRepository.findByRoomId(roomId).ifPresent(room -> {
            room.getParticipants().add(username);
            chatRoomRepository.save(room);
        });
    }

    public void removeParticipant(String roomId, String username) {
        chatRoomRepository.findByRoomId(roomId).ifPresent(room -> {
            room.getParticipants().remove(username);
            chatRoomRepository.save(room);
        });
    }

    private ChatRoom createRoom(String roomId, boolean isPrivate) {
        ChatRoom room = ChatRoom.builder()
                .roomId(roomId)
                .name(roomId)
                .isPrivate(isPrivate)
                .createdAt(LocalDateTime.now())
                .build();
        return chatRoomRepository.save(room);
    }
}
