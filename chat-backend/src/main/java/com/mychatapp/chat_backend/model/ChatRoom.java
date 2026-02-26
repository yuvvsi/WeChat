package com.mychatapp.chat_backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "rooms")
public class ChatRoom {
    @Id
    private String id;
    private String name;
    // for private chats, store both usernames e.g "john_jane"
    private String roomId;
    private boolean isPrivate;
    @Builder.Default
    private Set<String> participants = new HashSet<>();
    private LocalDateTime createdAt;
}
