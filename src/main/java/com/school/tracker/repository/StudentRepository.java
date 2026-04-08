package com.school.tracker.repository;

import com.school.tracker.entity.Student;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {

    List<Student> findByNameContainingIgnoreCase(String name);

    List<Student> findByStudentClassIgnoreCase(String studentClass);

    List<Student> findByNameContainingIgnoreCaseAndStudentClassIgnoreCase(String name, String studentClass);
}
