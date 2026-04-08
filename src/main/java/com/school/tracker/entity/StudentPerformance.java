package com.school.tracker.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "performance",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uk_performance_student_subject",
                        columnNames = {"student_id", "subject"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentPerformance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "subject", nullable = false, length = 128)
    private String subject;

    @Column(name = "mid_marks", precision = 6, scale = 2)
    private BigDecimal midMarks;

    @Column(name = "final_marks", precision = 6, scale = 2)
    private BigDecimal finalMarks;

    @Column(name = "practical_marks", precision = 6, scale = 2)
    private BigDecimal practicalMarks;
}
