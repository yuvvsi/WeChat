package com.mychatapp.chat_backend.controller;

import com.mychatapp.chat_backend.model.ChatMessage;
import com.mychatapp.chat_backend.model.ChatRoom;
import com.mychatapp.chat_backend.model.User;
import com.mychatapp.chat_backend.repository.UserRepository;
import com.mychatapp.chat_backend.service.ChatMessageService;
import com.mychatapp.chat_backend.service.ChatRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatRestController {

    private final ChatMessageService chatMessageService;
    private final ChatRoomService chatRoomService;
    private final UserRepository userRepository;

    // Get full history for a room
    @GetMapping("/history/{roomId}")
    public ResponseEntity<List<ChatMessage>> getRoomHistory(@PathVariable String roomId) {
        return ResponseEntity.ok(chatMessageService.getRoomHistory(roomId));
    }

    // Get paginated history
    @GetMapping("/history/{roomId}/paginated")
    public ResponseEntity<List<ChatMessage>> getPaginatedHistory(
            @PathVariable String roomId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(chatMessageService.getRoomHistoryPaginated(roomId, page, size));
    }

    // Get or create a room
    @PostMapping("/room/{roomName}")
    public ResponseEntity<ChatRoom> getOrCreateRoom(@PathVariable String roomName) {
        return ResponseEntity.ok(chatRoomService.getOrCreateRoom(roomName));
    }

    @GetMapping("/users/search")
    public ResponseEntity<List<String>> searchUsers(@RequestParam String query,
                                                    Principal principal) {
        return ResponseEntity.ok(
                userRepository.findByUsernameContainingIgnoreCase(query)
                        .stream()
                        .map(User::getUsername)
                        .filter(username -> !username.equals(principal.getName()))
                        .collect(java.util.stream.Collectors.toList())
        );
    }
    @GetMapping("/users/online")
    public ResponseEntity<List<String>> getOnlineUsers() {
        return ResponseEntity.ok(
                userRepository.findByOnlineTrue()
                        .stream()
                        .map(User::getUsername)
                        .collect(java.util.stream.Collectors.toList())
        );
    }
}
