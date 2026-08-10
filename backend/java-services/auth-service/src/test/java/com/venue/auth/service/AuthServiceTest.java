package com.venue.auth.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.venue.auth.entity.User;
import com.venue.auth.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setUserid(1);
        sampleUser.setUsername("testuser");
        sampleUser.setPassword("password123");
        sampleUser.setEmail("test@example.com");
        sampleUser.setContactnumber("1234567890");
    }

    @Test
    void registerUser_Success() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User result = authService.registerUser(sampleUser);

        assertNotNull(result);
        assertEquals("encodedPassword", result.getPassword());
        assertEquals(2, result.getRoleid()); // Default customer role
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void registerUser_ThrowsException_WhenUsernameBlank() {
        sampleUser.setUsername("  ");
        Exception exception = assertThrows(RuntimeException.class, () -> authService.registerUser(sampleUser));
        assertEquals("Username is required", exception.getMessage());
    }

    @Test
    void registerUser_ThrowsException_WhenUsernameTaken() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(sampleUser));

        Exception exception = assertThrows(RuntimeException.class, () -> authService.registerUser(sampleUser));
        assertEquals("Username is already taken", exception.getMessage());
    }

    @Test
    void registerUser_ThrowsException_WhenInvalidContactNumber() {
        sampleUser.setContactnumber("123");
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.empty());

        Exception exception = assertThrows(RuntimeException.class, () -> authService.registerUser(sampleUser));
        assertTrue(exception.getMessage().contains("Contact number must be exactly 10 digits"));
    }

    @Test
    void authenticateUser_Success() {
        sampleUser.setPassword("encodedPassword");
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);

        Optional<User> result = authService.authenticateUser("testuser", "password123");

        assertTrue(result.isPresent());
        assertEquals("testuser", result.get().getUsername());
    }

    @Test
    void authenticateUser_Failure_WrongPassword() {
        sampleUser.setPassword("encodedPassword");
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("wrongpass", "encodedPassword")).thenReturn(false);

        Optional<User> result = authService.authenticateUser("testuser", "wrongpass");

        assertTrue(result.isEmpty());
    }
}
