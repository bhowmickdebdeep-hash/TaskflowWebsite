package com.taskflow.service;

import com.taskflow.dto.Dtos.*;
import com.taskflow.exception.ApiException;
import com.taskflow.model.User;
import com.taskflow.repository.UserRepository;
import com.taskflow.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse register(RegisterRequest req) {
        if (!req.password().equals(req.confirmPassword())) {
            throw ApiException.badRequest("Passwords do not match");
        }
        if (userRepository.existsByUsernameIgnoreCase(req.username().trim())) {
            throw ApiException.conflict("Username already taken");
        }
        if (userRepository.existsByEmailIgnoreCase(req.email().trim())) {
            throw ApiException.conflict("Email already registered");
        }
        User u = new User();
        u.setFirstName(req.firstName().trim());
        u.setLastName(req.lastName().trim());
        u.setUsername(req.username().trim());
        u.setEmail(req.email().trim().toLowerCase());
        u.setPassword(passwordEncoder.encode(req.password()));
        u = userRepository.save(u);
        return new AuthResponse(jwtUtil.generateToken(u.getUsername()), UserResponse.from(u));
    }

    public AuthResponse login(LoginRequest req) {
        String id = req.usernameOrEmail().trim();
        User u = userRepository.findByUsername(id)
                .or(() -> userRepository.findByEmail(id.toLowerCase()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (!passwordEncoder.matches(req.password(), u.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        return new AuthResponse(jwtUtil.generateToken(u.getUsername()), UserResponse.from(u));
    }
}
