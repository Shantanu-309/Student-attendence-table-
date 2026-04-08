package com.school.tracker.controller;

import com.school.tracker.dto.PerformanceRequest;
import com.school.tracker.dto.PerformanceResponse;
import com.school.tracker.service.PerformanceService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class PerformanceController {

    private final PerformanceService performanceService;

    @PostMapping("/performance")
    public PerformanceResponse save(@Valid @RequestBody PerformanceRequest request) {
        return performanceService.savePerformance(request);
    }

    /** All subject-wise mark rows for the student (may be empty). */
    @GetMapping("/performance/{studentId}")
    public List<PerformanceResponse> list(@PathVariable Long studentId) {
        return performanceService.findAllByStudentId(studentId);
    }
}
