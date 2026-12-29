package com.taskflow.service;

import com.taskflow.dto.Dtos.*;
import com.taskflow.model.TaskStatus;
import com.taskflow.model.User;
import com.taskflow.repository.ProjectRepository;
import com.taskflow.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final CurrentUserService currentUser;
    private final TaskService taskService;

    public DashboardService(ProjectRepository projectRepository, TaskRepository taskRepository,
                            CurrentUserService currentUser, TaskService taskService) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.currentUser = currentUser;
        this.taskService = taskService;
    }

    public DashboardResponse get() {
        User me = currentUser.get();
        Long id = me.getId();

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (TaskStatus s : TaskStatus.values()) {
            byStatus.put(s.name(), taskRepository.countByAssigneeIdAndStatus(id, s));
        }

        List<TaskResponse> recent = taskRepository.findTop5ByProjectOwnerIdOrAssigneeIdOrderByIdDesc(id, id)
                .stream().map(t -> taskService.toResponse(t, me)).toList();

        return new DashboardResponse(
                projectRepository.countByOwnerId(id),
                taskRepository.countByProjectOwnerId(id),
                taskRepository.countByAssigneeId(id),
                taskRepository.countByAssigneeIdAndDueDateBeforeAndStatusNot(id, LocalDate.now(), TaskStatus.COMPLETED),
                byStatus,
                recent);
    }
}
