package com.school.tracker.repository;

import com.school.tracker.entity.Attendance;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByStudent_IdOrderByDateAscSubjectAsc(Long studentId);

    List<Attendance> findByStudent_IdAndSubjectOrderByDateAscSubjectAsc(Long studentId, String subject);

    List<Attendance> findByDateOrderByStudent_IdAscSubjectAsc(LocalDate date);

    List<Attendance> findByDateAndSubjectOrderByStudent_IdAscSubjectAsc(LocalDate date, String subject);
}
