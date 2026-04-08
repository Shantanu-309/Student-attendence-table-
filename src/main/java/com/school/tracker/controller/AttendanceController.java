package com.school.tracker.controller;

import com.school.tracker.dto.AttendanceRequest;
import com.school.tracker.dto.AttendanceResponse;
import com.school.tracker.service.AttendanceService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/attendance")
    public AttendanceResponse mark(@Valid @RequestBody AttendanceRequest request) {
        return attendanceService.markAttendance(request);
    }

    @GetMapping("/attendance/{studentId}")
    public List<AttendanceResponse> byStudent(
            @PathVariable Long studentId, @RequestParam(required = false) String subject) {
        return attendanceService.findByStudentId(studentId, subject);
    }

    @GetMapping(value = "/attendance", params = "date")
    public List<AttendanceResponse> byDate(
            @RequestParam LocalDate date, @RequestParam(required = false) String subject) {
        return attendanceService.findByDate(date, subject);
    }
}
