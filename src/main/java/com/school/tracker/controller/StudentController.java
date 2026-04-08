package com.school.tracker.controller;

import com.school.tracker.dto.StudentRequest;
import com.school.tracker.dto.StudentResponse;
import com.school.tracker.service.StudentService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @PostMapping("/students")
    public ResponseEntity<StudentResponse> create(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.create(request));
    }

    @GetMapping("/students")
    public List<StudentResponse> list(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String studentClass) {
        if ((name == null || name.isBlank()) && (studentClass == null || studentClass.isBlank())) {
            return studentService.findAll();
        }
        return studentService.findFiltered(name, studentClass);
    }

    @GetMapping("/students/{id}")
    public StudentResponse getById(@PathVariable Long id) {
        return studentService.findById(id);
    }
}
