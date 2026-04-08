package com.school.tracker.repository;

import com.school.tracker.entity.StudentPerformance;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentPerformanceRepository extends JpaRepository<StudentPerformance, Long> {

    List<StudentPerformance> findByStudent_IdOrderBySubjectAsc(Long studentId);

    Optional<StudentPerformance> findByStudent_IdAndSubject(Long studentId, String subject);
}
