
package com.banking.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    private static final String SECRET =
            Base64.getEncoder().encodeToString(
                    "01234567890123456789012345678901"
                            .getBytes(StandardCharsets.UTF_8)
            );

    private static final Long USER_ID = 1L;
    private static final String EMAIL = "test@gmail.com";

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(SECRET, 86400000);
    }

    @Test
    void generateTokenSuccessfully() {

        String token = jwtService.generateToken(USER_ID, EMAIL);

        assertNotNull(token);
        assertFalse(token.isBlank());
    }

    @Test
    void extractEmailFromTokenSuccessfully() {

        String token = jwtService.generateToken(USER_ID, EMAIL);

        String extractedEmail = jwtService.extractEmail(token);

        assertEquals(EMAIL, extractedEmail);
    }

    @Test
    void validateTokenSuccessfully() {

        String token = jwtService.generateToken(USER_ID, EMAIL);

        boolean result = jwtService.isTokenValid(token, EMAIL);

        assertTrue(result);
    }

    @Test
    void rejectTokenForIncorrectEmail() {

        String token = jwtService.generateToken(USER_ID, EMAIL);

        boolean result = jwtService.isTokenValid(
                token,
                "another@gmail.com"
        );

        assertFalse(result);
    }

    @Test
    void rejectInvalidToken() {

        boolean result = jwtService.isTokenValid(
                "invalid.token.value",
                EMAIL
        );

        assertFalse(result);
    }

    @Test
    void rejectExpiredToken() {

        JwtService expiredJwtService = new JwtService(SECRET, -1000);

        String expiredToken = expiredJwtService.generateToken(
                USER_ID,
                EMAIL
        );

        boolean result = expiredJwtService.isTokenValid(
                expiredToken,
                EMAIL
        );

        assertFalse(result);
    }
}
