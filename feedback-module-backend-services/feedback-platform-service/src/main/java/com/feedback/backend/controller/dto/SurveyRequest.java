package com.feedback.backend.controller.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record SurveyRequest(
 @NotBlank @Size(min=2,max=160) String title,
 @Size(max=2000) String description,
 @NotBlank @Pattern(regexp="DRAFT|ACTIVE|PAUSED|CLOSED|ARCHIVED") String status,
 @NotBlank @Pattern(regexp="NPS|CSAT|CES|CUSTOM") String type,
 @NotNull Long projectId,
 @Size(max=60) String themeId,
 boolean anonymous,
 @NotEmpty @Size(max=100) List<@Valid QuestionRequest> questions
){
 public record QuestionRequest(
  @NotBlank @Size(max=500) String text,
  @NotBlank @Pattern(regexp="NPS|RATING|MCQ|TEXT|EMAIL|PHONE|CONTACT|BOOLEAN|SLIDER|MATRIX|RANK|DROPDOWN|CONSENT|UPLOAD|PICTURE|AUDIO|WELCOME|THANKYOU") String type,
  @Size(max=10000) String optionsJson,
  @Size(max=20000) String settingsJson,
  boolean required
 ){}
}
