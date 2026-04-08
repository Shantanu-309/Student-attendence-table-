package com.school.tracker.service;

import com.school.tracker.dto.PerformanceRequest;
import com.school.tracker.dto.PerformanceResponse;
import com.school.tracker.entity.Student;
import com.school.tracker.entity.StudentPerformance;
import com.school.tracker.repository.StudentPerformanceRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PerformanceService {

    private final StudentPerformanceRepository performanceRepository;
    private final StudentService studentService;

    @Transactional
    public PerformanceResponse savePerformance(PerformanceRequest request) {
        String subject =
                request.getSubject() == null ? "" : request.getSubject().trim();
        if (subject.isEmpty()) {
            throw new IllegalArgumentException("Subject is required");
        }
        Student student = studentService.getEntity(request.getStudentId());
        Optional<StudentPerformance> existing =
                performanceRepository.findByStudent_IdAndSubject(student.getId(), subject);
        StudentPerformance entity =
                existing.orElseGet(
                        () -> StudentPerformance.builder().student(student).subject(subject).build());
        entity.setMidMarks(request.getMidMarks());
        entity.setFinalMarks(request.getFinalMarks());
        entity.setPracticalMarks(request.getPracticalMarks());
        entity = performanceRepository.save(entity);
        return toResponse(entity);
    }

    @Transactional(readOnly = true)
    public List<PerformanceResponse> findAllByStudentId(Long studentId) {
        studentService.getEntity(studentId);
        return performanceRepository.findByStudent_IdOrderBySubjectAsc(studentId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StudentPerformance> findAllEntitiesByStudentId(Long studentId) {
        return performanceRepository.findByStudent_IdOrderBySubjectAsc(studentId);
    }

    private PerformanceResponse toResponse(StudentPerformance p) {
        return PerformanceResponse.builder()
                .id(p.getId())
                .studentId(p.getStudent().getId())
                .subject(p.getSubject())
                .midMarks(p.getMidMarks())
                .finalMarks(p.getFinalMarks())
                .practicalMarks(p.getPracticalMarks())
                .build();
    }
}
