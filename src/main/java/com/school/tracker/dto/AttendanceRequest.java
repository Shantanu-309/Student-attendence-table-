package com.school.tracker.dto;

import com.school.tracker.entity.AttendanceStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import lombok.Data;

@Data
public class AttendanceRequest {

    @NotNull
    private Long studentId;

    @NotNull
    private LocalDate date;

    @NotBlank
    private String subject;

    @NotNull
    private AttendanceStatus status;
}
