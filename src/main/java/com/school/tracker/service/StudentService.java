package com.school.tracker.service;

import com.school.tracker.dto.StudentRequest;
import com.school.tracker.dto.StudentResponse;
import com.school.tracker.entity.Student;
import com.school.tracker.exception.ResourceNotFoundException;
import com.school.tracker.repository.StudentRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;

    @Transactional
    public StudentResponse create(StudentRequest request) {
        Student student = Student.builder()
                .name(request.getName().trim())
                .studentClass(request.getClassValue().trim())
                .section(request.getSection().trim())
                .build();
        return toResponse(studentRepository.save(student));
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> findAll() {
        return studentRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> findFiltered(String name, String studentClass) {
        String n = name == null ? "" : name.trim();
        String c = studentClass == null ? "" : studentClass.trim();
        List<Student> list;
        if (!n.isEmpty() && !c.isEmpty()) {
            list = studentRepository.findByNameContainingIgnoreCaseAndStudentClassIgnoreCase(n, c);
        } else if (!n.isEmpty()) {
            list = studentRepository.findByNameContainingIgnoreCase(n);
        } else if (!c.isEmpty()) {
            list = studentRepository.findByStudentClassIgnoreCase(c);
        } else {
            list = studentRepository.findAll();
        }
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse findById(Long id) {
        return studentRepository.findById(id).map(this::toResponse).orElseThrow(
                () -> new ResourceNotFoundException("Student not found with id " + id));
    }

    @Transactional(readOnly = true)
    public Student getEntity(Long id) {
        return studentRepository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Student not found with id " + id));
    }

    private StudentResponse toResponse(Student s) {
        return StudentResponse.builder()
                .id(s.getId())
                .name(s.getName())
                .className(s.getStudentClass())
                .section(s.getSection())
                .build();
    }
}
