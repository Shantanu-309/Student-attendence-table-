package com.school.tracker.service;

import com.school.tracker.dto.StudentReportResponse;
import com.school.tracker.dto.StudentResponse;
import com.school.tracker.entity.Attendance;
import com.school.tracker.entity.AttendanceStatus;
import com.school.tracker.entity.StudentPerformance;
import com.school.tracker.repository.AttendanceRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReportService {

    private static final int SCALE = 2;

    private final StudentService studentService;
    private final AttendanceRepository attendanceRepository;
    private final PerformanceService performanceService;

    @Transactional(readOnly = true)
    public StudentReportResponse buildReport(Long studentId) {
        StudentResponse student = studentService.findById(studentId);
        List<Attendance> records = attendanceRepository.findByStudent_IdOrderByDateAscSubjectAsc(studentId);
        BigDecimal attendancePct = calculateAttendancePercentage(records);

        List<StudentPerformance> perfs = performanceService.findAllEntitiesByStudentId(studentId);
        BigDecimal mid = null;
        BigDecimal fin = null;
        BigDecimal prac = null;
        BigDecimal total = BigDecimal.ZERO;
        BigDecimal average = BigDecimal.ZERO;

        if (!perfs.isEmpty()) {
            int n = perfs.size();
            BigDecimal sumMid = BigDecimal.ZERO;
            BigDecimal sumFin = BigDecimal.ZERO;
            BigDecimal sumPrac = BigDecimal.ZERO;
            for (StudentPerformance p : perfs) {
                sumMid = sumMid.add(zeroIfNull(p.getMidMarks()));
                sumFin = sumFin.add(zeroIfNull(p.getFinalMarks()));
                sumPrac = sumPrac.add(zeroIfNull(p.getPracticalMarks()));
                total =
                        total
                                .add(zeroIfNull(p.getMidMarks()))
                                .add(zeroIfNull(p.getFinalMarks()))
                                .add(zeroIfNull(p.getPracticalMarks()));
            }
            BigDecimal nBd = BigDecimal.valueOf(n);
            mid = sumMid.divide(nBd, SCALE, RoundingMode.HALF_UP);
            fin = sumFin.divide(nBd, SCALE, RoundingMode.HALF_UP);
            prac = sumPrac.divide(nBd, SCALE, RoundingMode.HALF_UP);
            average =
                    total.divide(BigDecimal.valueOf(3L * n), SCALE, RoundingMode.HALF_UP);
        }

        return StudentReportResponse.builder()
                .student(student)
                .attendancePercentage(attendancePct)
                .midTermMarks(mid)
                .finalMarks(fin)
                .practicalMarks(prac)
                .totalMarks(total.setScale(SCALE, RoundingMode.HALF_UP))
                .averageMarks(average.setScale(SCALE, RoundingMode.HALF_UP))
                .build();
    }

    private static BigDecimal zeroIfNull(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }

    private static BigDecimal calculateAttendancePercentage(List<Attendance> records) {
        if (records.isEmpty()) {
            return BigDecimal.ZERO.setScale(1, RoundingMode.HALF_UP);
        }
        long present = records.stream().filter(a -> a.getStatus() == AttendanceStatus.PRESENT).count();
        return BigDecimal.valueOf(present * 100.0 / records.size()).setScale(1, RoundingMode.HALF_UP);
    }
}
