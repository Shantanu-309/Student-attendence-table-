package com.school.tracker.dto;

import com.school.tracker.entity.AttendanceStatus;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceResponse {

    private Long id;

    private Long studentId;

    private LocalDate date;

    private String subject;

    private AttendanceStatus status;
}
