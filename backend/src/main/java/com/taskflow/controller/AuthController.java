package com.taskflow.controller;

import com.taskflow.dto.Dtos.*;
import com.taskflow.repository.UserRepository;
import com.taskflow.service.AuthService;
import com.taskflow.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;
    private final CurrentUserService currentUser;
    private final UserRepository userRepository;

    public AuthController(AuthService authService, CurrentUserService currentUser, UserRepository userRepository) {
        this.authService = authService;
        this.currentUser = currentUser;
        this.userRepository = userRepository;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    /** Logged-in user (name shown in top-right + sidebar). */
    @GetMapping("/users/me")
    public UserResponse me() {
        return UserResponse.from(currentUser.get());
    }

    /** All registered users - used for the "Assigned User" dropdown on Create Task. */
    @GetMapping("/users")
    public List<UserResponse> users() {
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }
}
