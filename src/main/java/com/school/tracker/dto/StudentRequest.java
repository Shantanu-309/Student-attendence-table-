package com.school.tracker.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class StudentRequest {

    @NotBlank
    private String name;

    @NotBlank
    @JsonProperty("class")
    private String classValue;

    @NotBlank
    private String section;
}
