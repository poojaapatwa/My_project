package com.venue.business.service;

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

import com.venue.business.entity.User;
import com.venue.business.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
public class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setUserid(1);
        sampleUser.setUsername("businessUser");
        sampleUser.setPassword("plainPassword");
        sampleUser.setEmail("user@business.com");
        sampleUser.setContactnumber("9876543210");
    }

    @Test
    void registerUser_Success() {
        when(userRepository.findByUsername("businessUser")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("user@business.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("plainPassword")).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        User registered = userService.registerUser(sampleUser);

        assertNotNull(registered);
        assertEquals("hashedPassword", registered.getPassword());
        assertEquals(2, registered.getRoleid());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void getUserById_Success() {
        when(userRepository.findById(1)).thenReturn(Optional.of(sampleUser));

        User result = userService.getUserById(1);

        assertNotNull(result);
        assertEquals("businessUser", result.getUsername());
    }

    @Test
    void getUserById_NotFound_ThrowsException() {
        when(userRepository.findById(99)).thenReturn(Optional.empty());

        Exception ex = assertThrows(RuntimeException.class, () -> userService.getUserById(99));
        assertTrue(ex.getMessage().contains("User not found"));
    }
}
