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
public class PerformanceResponse {

    private Long id;
    private Long studentId;

    private String subject;

    private BigDecimal midMarks;
    private BigDecimal finalMarks;
    private BigDecimal practicalMarks;
}
