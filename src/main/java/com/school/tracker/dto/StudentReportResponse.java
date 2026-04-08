package com.school.tracker.dto;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentReportResponse {

    private StudentResponse student;
    private BigDecimal attendancePercentage;
    private BigDecimal midTermMarks;
    private BigDecimal finalMarks;
    private BigDecimal practicalMarks;
    private BigDecimal totalMarks;
    private BigDecimal averageMarks;
}
