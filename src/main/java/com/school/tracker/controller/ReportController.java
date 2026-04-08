package com.school.tracker.controller;

import com.school.tracker.dto.StudentReportResponse;
import com.school.tracker.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/report/{studentId}")
    public StudentReportResponse report(@PathVariable Long studentId) {
        return reportService.buildReport(studentId);
    }
}
