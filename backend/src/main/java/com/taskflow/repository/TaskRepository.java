package com.taskflow.repository;

import com.taskflow.model.Priority;
import com.taskflow.model.Task;
import com.taskflow.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByProjectIdOrderByDueDateAsc(Long projectId);

    // ---- dashboard counts ----
    long countByProjectOwnerId(Long ownerId);
    long countByAssigneeId(Long assigneeId);
    long countByAssigneeIdAndStatus(Long assigneeId, TaskStatus status);
    long countByAssigneeIdAndDueDateBeforeAndStatusNot(Long assigneeId, LocalDate date, TaskStatus status);

    List<Task> findTop5ByProjectOwnerIdOrAssigneeIdOrderByIdDesc(Long ownerId, Long assigneeId);

    // ---- task list + search + filters (parameterised, no string concatenation) ----
    @Query("""
            select t from Task t
            where (t.project.owner.id = :userId or t.assignee.id = :userId)
              and (:projectId is null or t.project.id = :projectId)
              and (:status is null or t.status = :status)
              and (:priority is null or t.priority = :priority)
              and (lower(t.title) like lower(concat('%', :search, '%'))
                   or lower(coalesce(t.description, '')) like lower(concat('%', :search, '%')))
            order by t.dueDate asc
            """)
    List<Task> search(@Param("userId") Long userId,
                      @Param("search") String search,
                      @Param("projectId") Long projectId,
                      @Param("status") TaskStatus status,
                      @Param("priority") Priority priority);
}
