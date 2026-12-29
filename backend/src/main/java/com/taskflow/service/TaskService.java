package com.taskflow.service;

import com.taskflow.dto.Dtos.*;
import com.taskflow.exception.ApiException;
import com.taskflow.model.*;
import com.taskflow.repository.ProjectRepository;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUser;

    public TaskService(TaskRepository taskRepository, ProjectRepository projectRepository,
                       UserRepository userRepository, CurrentUserService currentUser) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    // ---------- Screen 07: list + search ----------
    @Transactional(readOnly = true)
    public List<TaskResponse> search(String search, Long projectId, TaskStatus status, Priority priority) {
        User me = currentUser.get();
        String s = search == null ? "" : search.trim();
        return taskRepository.search(me.getId(), s, projectId, status, priority)
                .stream().map(t -> toResponse(t, me)).toList();
    }

    // ---------- Screen 09: details ----------
    @Transactional(readOnly = true)
    public TaskResponse get(Long id) {
        User me = currentUser.get();
        Task t = find(id);
        if (!isOwner(t, me) && !isAssignee(t, me)) {
            throw ApiException.forbidden("You do not have access to this task");
        }
        return toResponse(t, me);
    }

    // ---------- Screen 08: create ----------
    public TaskResponse create(TaskRequest req) {
        User me = currentUser.get();
        Project project = projectRepository.findById(req.projectId())
                .orElseThrow(() -> ApiException.notFound("Project not found"));
        if (!project.getOwner().getId().equals(me.getId())) {
            throw ApiException.forbidden("You can only create tasks under projects you own");
        }
        User assignee = userRepository.findById(req.assignedUserId())
                .orElseThrow(() -> ApiException.badRequest("Assigned user does not exist"));
        validateDueDate(project, req);

        Task t = new Task();
        apply(t, req, project, assignee);
        t.setCreatedBy(me);
        return toResponse(taskRepository.save(t), me);
    }

    // ---------- Screen 08: edit (project owner edits all fields) ----------
    public TaskResponse update(Long id, TaskRequest req) {
        User me = currentUser.get();
        Task t = find(id);
        if (!isOwner(t, me)) {
            throw ApiException.forbidden("Only the project owner can edit task details. Assignees can only update status.");
        }
        Project project = projectRepository.findById(req.projectId())
                .orElseThrow(() -> ApiException.notFound("Project not found"));
        if (!project.getOwner().getId().equals(me.getId())) {
            throw ApiException.forbidden("You can only move tasks to projects you own");
        }
        User assignee = userRepository.findById(req.assignedUserId())
                .orElseThrow(() -> ApiException.badRequest("Assigned user does not exist"));
        validateDueDate(project, req);

        apply(t, req, project, assignee);
        return toResponse(taskRepository.save(t), me);
    }

    // ---------- Screen 09: assignee updates status only ----------
    public TaskResponse updateStatus(Long id, TaskStatus status) {
        User me = currentUser.get();
        Task t = find(id);
        if (!isAssignee(t, me) && !isOwner(t, me)) {
            throw ApiException.forbidden("Only the assignee can update this task's status");
        }
        t.setStatus(status);
        return toResponse(taskRepository.save(t), me);
    }

    public void delete(Long id) {
        User me = currentUser.get();
        Task t = find(id);
        if (!isOwner(t, me)) {
            throw ApiException.forbidden("Only the project owner can delete tasks");
        }
        taskRepository.delete(t);
    }

    // ---------- helpers ----------
    private Task find(Long id) {
        return taskRepository.findById(id).orElseThrow(() -> ApiException.notFound("Task not found"));
    }

    private boolean isOwner(Task t, User u)    { return t.getProject().getOwner().getId().equals(u.getId()); }
    private boolean isAssignee(Task t, User u) { return t.getAssignee().getId().equals(u.getId()); }

    private void validateDueDate(Project p, TaskRequest req) {
        if (req.dueDate().isBefore(p.getStartDate()) || req.dueDate().isAfter(p.getEndDate())) {
            throw ApiException.badRequest("Due date must be within the selected project date range ("
                    + p.getStartDate() + " to " + p.getEndDate() + ")");
        }
    }

    private void apply(Task t, TaskRequest req, Project project, User assignee) {
        t.setTitle(req.title().trim());
        t.setDescription(req.description());
        t.setPriority(req.priority());
        t.setStatus(req.status());
        t.setDueDate(req.dueDate());
        t.setProject(project);
        t.setAssignee(assignee);
    }

    public TaskResponse toResponse(Task t, User me) {
        boolean owner = isOwner(t, me);
        boolean assignee = isAssignee(t, me);
        return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(), t.getPriority(),
                t.getStatus(), t.getDueDate(),
                t.getProject().getId(), t.getProject().getName(),
                t.getAssignee().getId(), t.getAssignee().getFullName(),
                t.getCreatedBy().getId(), t.getCreatedBy().getFullName(),
                owner, owner || assignee);
    }
}
