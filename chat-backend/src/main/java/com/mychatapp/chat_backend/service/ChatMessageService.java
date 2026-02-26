package com.mychatapp.chat_backend.service;

import com.mychatapp.chat_backend.model.ChatMessage;
import com.mychatapp.chat_backend.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;

    public ChatMessage save(ChatMessage message) {
        message.setTimestamp(LocalDateTime.now());
        return chatMessageRepository.save(message);
    }

    // Get full history for a room (ascending order for display)
    public List<ChatMessage> getRoomHistory(String roomId) {
        return chatMessageRepository.findByRoomIdOrderByTimestampAsc(roomId);
    }

    // Get paginated history — useful when room has thousands of messages
    public List<ChatMessage> getRoomHistoryPaginated(String roomId, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("timestamp").descending());
        List<ChatMessage> messages = chatMessageRepository
                .findByRoomIdOrderByTimestampDesc(roomId, pageRequest);

        // Reverse so oldest is first for display
        java.util.Collections.reverse(messages);
        return messages;
    }
}
