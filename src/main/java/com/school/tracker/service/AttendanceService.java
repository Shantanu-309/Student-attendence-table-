package com.school.tracker.service;

import com.school.tracker.dto.AttendanceRequest;
import com.school.tracker.dto.AttendanceResponse;
import com.school.tracker.entity.Attendance;
import com.school.tracker.entity.Student;
import com.school.tracker.repository.AttendanceRepository;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentService studentService;

    @Transactional
    public AttendanceResponse markAttendance(AttendanceRequest request) {
        String subject = request.getSubject() == null ? "" : request.getSubject().trim();
        if (subject.isEmpty()) {
            throw new IllegalArgumentException("Subject is required");
        }
        Student student = studentService.getEntity(request.getStudentId());
        Attendance attendance =
                Attendance.builder()
                        .student(student)
                        .date(request.getDate())
                        .subject(subject)
                        .status(request.getStatus())
                        .build();
        try {
            attendance = attendanceRepository.save(attendance);
        } catch (DataIntegrityViolationException e) {
            throw new IllegalArgumentException(
                    "Attendance already recorded for this student on "
                            + request.getDate()
                            + " for subject \""
                            + subject
                            + "\"");
        }
        return toResponse(attendance);
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> findByStudentId(Long studentId, String subjectFilter) {
        studentService.getEntity(studentId);
        List<Attendance> rows;
        if (subjectFilter != null && !subjectFilter.isBlank()) {
            String s = subjectFilter.trim();
            rows = attendanceRepository.findByStudent_IdAndSubjectOrderByDateAscSubjectAsc(studentId, s);
        } else {
            rows = attendanceRepository.findByStudent_IdOrderByDateAscSubjectAsc(studentId);
        }
        return rows.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> findByDate(LocalDate date, String subjectFilter) {
        List<Attendance> rows;
        if (subjectFilter != null && !subjectFilter.isBlank()) {
            String s = subjectFilter.trim();
            rows = attendanceRepository.findByDateAndSubjectOrderByStudent_IdAscSubjectAsc(date, s);
        } else {
            rows = attendanceRepository.findByDateOrderByStudent_IdAscSubjectAsc(date);
        }
        return rows.stream().map(this::toResponse).toList();
    }

    private AttendanceResponse toResponse(Attendance a) {
        return AttendanceResponse.builder()
                .id(a.getId())
                .studentId(a.getStudent().getId())
                .date(a.getDate())
                .subject(a.getSubject())
                .status(a.getStatus())
                .build();
    }
}
