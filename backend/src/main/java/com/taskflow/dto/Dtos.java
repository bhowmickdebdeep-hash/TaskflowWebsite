package com.taskflow.dto;

import com.taskflow.model.*;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class Dtos {

    // ---------- auth ----------
    public record RegisterRequest(
            @NotBlank(message = "First name is required") String firstName,
            @NotBlank(message = "Last name is required") String lastName,
            @NotBlank(message = "Username is required")
            @Size(min = 3, max = 50, message = "Username must be 3-50 characters") String username,
            @NotBlank(message = "Email is required") @Email(message = "Invalid email address") String email,
            @NotBlank(message = "Password is required")
            @Size(min = 8, message = "Password must be at least 8 characters") String password,
            @NotBlank(message = "Confirm password is required") String confirmPassword) {}

    public record LoginRequest(
            @NotBlank(message = "Username or email is required") String usernameOrEmail,
            @NotBlank(message = "Password is required") String password) {}

    public record UserResponse(Long id, String firstName, String lastName, String fullName,
                               String username, String email) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getFirstName(), u.getLastName(),
                    u.getFullName(), u.getUsername(), u.getEmail());
        }
    }

    public record AuthResponse(String token, UserResponse user) {}

    // ---------- projects ----------
    public record ProjectRequest(
            @NotBlank(message = "Project name is required") String name,
            @Size(max = 1000, message = "Description too long") String description,
            @NotNull(message = "Start date is required") LocalDate startDate,
            @NotNull(message = "End date is required") LocalDate endDate,
            @NotNull(message = "Status is required") ProjectStatus status) {}

    public record ProjectResponse(Long id, String name, String description, LocalDate startDate,
                                  LocalDate endDate, ProjectStatus status, Long ownerId,
                                  String ownerName, boolean canEdit) {}

    public record ProjectDetailResponse(ProjectResponse project, List<TaskResponse> tasks) {}

    // ---------- tasks ----------
    public record TaskRequest(
            @NotBlank(message = "Task title is required") String title,
            @NotNull(message = "Project is required") Long projectId,
            @NotNull(message = "Assigned user is required") Long assignedUserId,
            @NotNull(message = "Priority is required") Priority priority,
            @NotNull(message = "Status is required") TaskStatus status,
            @NotNull(message = "Due date is required") LocalDate dueDate,
            @Size(max = 2000, message = "Description too long") String description) {}

    public record StatusUpdateRequest(@NotNull(message = "Status is required") TaskStatus status) {}

    public record TaskResponse(Long id, String title, String description, Priority priority,
                               TaskStatus status, LocalDate dueDate,
                               Long projectId, String projectName,
                               Long assignedToId, String assignedToName,
                               Long createdById, String createdByName,
                               boolean canEditAll, boolean canUpdateStatus) {}

    // ---------- dashboard ----------
    public record DashboardResponse(long myProjects, long tasksInMyProjects, long assignedToMe,
                                    long overdueTasks, Map<String, Long> assignedByStatus,
                                    List<TaskResponse> recentTasks) {}
}
