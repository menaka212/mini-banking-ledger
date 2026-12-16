
package com.banking.service;
import com.banking.dto.LoginRequest;
import com.banking.dto.LoginResponse;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import com.banking.dto.RegisterRequest;
import com.banking.dto.RegisterResponse;
import com.banking.entity.User;
import com.banking.exception.DuplicateResourceException;
import com.banking.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private JwtService jwtService;

    private BCryptPasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;
   @BeforeEach
void setUp() {
    passwordEncoder = new BCryptPasswordEncoder();

    userService = new UserService(
            userRepository,
            passwordEncoder,
            jwtService
    );
}
    @Test
    void registerUserSuccessfully() {

        RegisterRequest request = new RegisterRequest(
                "Test User",
                "test@gmail.com",
                "Password@123"
        );

        when(userRepository.existsByEmail(request.email()))
                .thenReturn(false);

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> {
                    User user = invocation.getArgument(0);
                    user.setId(1L);
                    return user;
                });

        RegisterResponse response = userService.register(request);

        assertNotNull(response);
        assertEquals(1L, response.userId());
        assertEquals("Test User", response.name());
        assertEquals("test@gmail.com", response.email());
        assertEquals("User registered successfully", response.message());

        verify(userRepository).existsByEmail(request.email());
        verify(userRepository).save(any(User.class));
    }

    @Test
    void registerUserWithExistingEmail() {

        RegisterRequest request = new RegisterRequest(
                "Test User",
                "existing@gmail.com",
                "Password@123"
        );

        when(userRepository.existsByEmail(request.email()))
                .thenReturn(true);

        assertThrows(
                DuplicateResourceException.class,
                () -> userService.register(request)
        );

        verify(userRepository).existsByEmail(request.email());

        verify(userRepository, never()).save(any(User.class));
    }
@Test
void loginSuccessfully() {

    User user = new User();
    user.setId(1L);
    user.setName("Test User");
    user.setEmail("test@gmail.com");

    BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    user.setPassword(encoder.encode("Password@123"));

    LoginRequest request = new LoginRequest(
            "test@gmail.com",
            "Password@123"
    );

    when(userRepository.findByEmail(request.email()))
            .thenReturn(java.util.Optional.of(user));

    when(jwtService.generateToken(1L, "test@gmail.com"))
            .thenReturn("mock-jwt-token");

    LoginResponse response = userService.login(request);

    assertNotNull(response);
    assertEquals(1L, response.userId());
    assertEquals("Test User", response.name());
    assertEquals("test@gmail.com", response.email());
    assertEquals("mock-jwt-token", response.token());
    assertEquals("Login successful", response.message());

    verify(userRepository).findByEmail(request.email());
    verify(jwtService).generateToken(1L, "test@gmail.com");
}

@Test
void loginWithIncorrectPassword() {

    User user = new User();
    user.setId(1L);
    user.setName("Test User");
    user.setEmail("test@gmail.com");

    BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    user.setPassword(encoder.encode("Password@123"));

    LoginRequest request = new LoginRequest(
            "test@gmail.com",
            "WrongPassword@123"
    );

    when(userRepository.findByEmail(request.email()))
            .thenReturn(java.util.Optional.of(user));

    RuntimeException exception = assertThrows(
            RuntimeException.class,
            () -> userService.login(request)
    );

    assertEquals("Invalid email or password", exception.getMessage());

    verify(userRepository).findByEmail(request.email());
    verify(jwtService, never()).generateToken(anyLong(), anyString());
}

@Test
void loginWithUnregisteredEmail() {

    LoginRequest request = new LoginRequest(
            "unknown@gmail.com",
            "Password@123"
    );

    when(userRepository.findByEmail(request.email()))
            .thenReturn(java.util.Optional.empty());

    RuntimeException exception = assertThrows(
            RuntimeException.class,
            () -> userService.login(request)
    );

    assertEquals("Invalid email or password", exception.getMessage());

    verify(userRepository).findByEmail(request.email());
    verify(jwtService, never()).generateToken(anyLong(), anyString());
}
}
