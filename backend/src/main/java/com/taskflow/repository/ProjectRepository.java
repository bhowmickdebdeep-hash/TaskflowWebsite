package com.taskflow.repository;

import com.taskflow.model.Project;
import com.taskflow.model.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    long countByOwnerId(Long ownerId);

    @Query("""
            select p from Project p
            where (:status is null or p.status = :status)
              and lower(p.name) like lower(concat('%', :search, '%'))
            order by p.createdAt desc
            """)
    List<Project> search(@Param("search") String search, @Param("status") ProjectStatus status);
}
