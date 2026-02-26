package com.mychatapp.chat_backend.repository;

import com.mychatapp.chat_backend.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    List<User> findByUsernameContainingIgnoreCase(String username);
    List<User> findByOnlineTrue();
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}
