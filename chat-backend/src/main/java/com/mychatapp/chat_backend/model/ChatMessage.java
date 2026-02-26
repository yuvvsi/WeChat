package com.mychatapp.chat_backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "messages")
public class ChatMessage {
    @Id
    private String id;
    private String content;
    private String senderId;
    private String senderUsername;
    @Indexed
    private String roomId;
    private String recipientUsername;
    private MessageType type;
    @Indexed
    private LocalDateTime timestamp;
    public enum MessageType {
        CHAT, JOIN, LEAVE
    }
}
