
package com.banking.service;

import com.banking.dto.RegisterRequest;
import com.banking.dto.RegisterResponse;
import com.banking.entity.User;
import com.banking.repository.UserRepository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class UserServiceIntegrationTest {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    @Test
    void registerUserSuccessfullyInDatabase() {

        RegisterRequest request = new RegisterRequest(
                "Test User",
                "integration@gmail.com",
                "Password@123"
        );

        RegisterResponse response = userService.register(request);

        assertNotNull(response);
        assertNotNull(response.userId());
        assertEquals("Test User", response.name());
        assertEquals("integration@gmail.com", response.email());

        // Verify user is actually persisted in PostgreSQL
        User savedUser = userRepository
                .findByEmail("integration@gmail.com")
                .orElseThrow();

        assertEquals("Test User", savedUser.getName());
        assertEquals("integration@gmail.com", savedUser.getEmail());

        // Verify password is hashed
        assertNotEquals("Password@123", savedUser.getPassword());

        assertTrue(
                passwordEncoder.matches(
                        "Password@123",
                        savedUser.getPassword()
                )
        );
    }
}
