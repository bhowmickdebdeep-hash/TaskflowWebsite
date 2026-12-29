package com.taskflow.service;

import com.taskflow.dto.Dtos.*;
import com.taskflow.exception.ApiException;
import com.taskflow.model.Project;
import com.taskflow.model.ProjectStatus;
import com.taskflow.model.User;
import com.taskflow.repository.ProjectRepository;
import com.taskflow.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final CurrentUserService currentUser;
    private final TaskService taskService;

    public ProjectService(ProjectRepository projectRepository, TaskRepository taskRepository,
                          CurrentUserService currentUser, TaskService taskService) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.currentUser = currentUser;
        this.taskService = taskService;
    }

    // ---------- Screen 04 ----------
    @Transactional(readOnly = true)
    public List<ProjectResponse> list(String search, ProjectStatus status) {
        User me = currentUser.get();
        String s = search == null ? "" : search.trim();
        return projectRepository.search(s, status).stream().map(p -> toResponse(p, me)).toList();
    }

    // ---------- Screen 06 ----------
    @Transactional(readOnly = true)
    public ProjectDetailResponse details(Long id) {
        User me = currentUser.get();
        Project p = find(id);
        List<TaskResponse> tasks = taskRepository.findByProjectIdOrderByDueDateAsc(id)
                .stream().map(t -> taskService.toResponse(t, me)).toList();
        return new ProjectDetailResponse(toResponse(p, me), tasks);
    }

    // ---------- Screen 05 ----------
    public ProjectResponse create(ProjectRequest req) {
        User me = currentUser.get();
        validateDates(req);
        Project p = new Project();
        apply(p, req);
        p.setOwner(me); // owner from session, never from input
        return toResponse(projectRepository.save(p), me);
    }

    public ProjectResponse update(Long id, ProjectRequest req) {
        User me = currentUser.get();
        Project p = find(id);
        requireOwner(p, me, "Only the project owner can edit this project");
        validateDates(req);
        apply(p, req);
        return toResponse(projectRepository.save(p), me);
    }

    public void delete(Long id) {
        User me = currentUser.get();
        Project p = find(id);
        requireOwner(p, me, "Only the project owner can delete this project");
        projectRepository.delete(p); // tasks removed via cascade
    }

    // ---------- helpers ----------
    private Project find(Long id) {
        return projectRepository.findById(id).orElseThrow(() -> ApiException.notFound("Project not found"));
    }

    private void requireOwner(Project p, User me, String msg) {
        if (!p.getOwner().getId().equals(me.getId())) throw ApiException.forbidden(msg);
    }

    private void validateDates(ProjectRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw ApiException.badRequest("End date must be on or after start date");
        }
    }

    private void apply(Project p, ProjectRequest req) {
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setStartDate(req.startDate());
        p.setEndDate(req.endDate());
        p.setStatus(req.status());
    }

    private ProjectResponse toResponse(Project p, User me) {
        return new ProjectResponse(p.getId(), p.getName(), p.getDescription(), p.getStartDate(),
                p.getEndDate(), p.getStatus(), p.getOwner().getId(), p.getOwner().getFullName(),
                p.getOwner().getId().equals(me.getId()));
    }
}
