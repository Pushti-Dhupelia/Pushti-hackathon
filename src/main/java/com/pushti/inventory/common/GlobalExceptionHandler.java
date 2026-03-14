package com.pushti.inventory.common;

import io.swagger.v3.oas.annotations.Hidden;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@Hidden
public class GlobalExceptionHandler {

  @ExceptionHandler(IllegalArgumentException.class)
  @Hidden
  public ResponseEntity<ApiError> handleIllegalArgument(IllegalArgumentException ex, HttpServletRequest req) {
    return error(HttpStatus.BAD_REQUEST, ex, req);
  }

  @ExceptionHandler(BadCredentialsException.class)
  @Hidden
  public ResponseEntity<ApiError> handleBadCredentials(BadCredentialsException ex, HttpServletRequest req) {
    return error(HttpStatus.UNAUTHORIZED, ex, req);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  @Hidden
  public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest req) {
    String message = ex.getBindingResult().getFieldErrors().stream()
        .findFirst()
        .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
        .orElse("Validation failed");
    return error(HttpStatus.BAD_REQUEST, new IllegalArgumentException(message), req);
  }

  @ExceptionHandler(ConstraintViolationException.class)
  @Hidden
  public ResponseEntity<ApiError> handleConstraintViolation(ConstraintViolationException ex, HttpServletRequest req) {
    return error(HttpStatus.BAD_REQUEST, new IllegalArgumentException(ex.getMessage()), req);
  }

  @ExceptionHandler(Exception.class)
  @Hidden
  public ResponseEntity<ApiError> handleGeneric(Exception ex, HttpServletRequest req) {
    return error(HttpStatus.INTERNAL_SERVER_ERROR, ex, req);
  }

  private ResponseEntity<ApiError> error(HttpStatus status, Exception ex, HttpServletRequest req) {
    ApiError body = new ApiError(
        Instant.now(),
        status.value(),
        status.getReasonPhrase(),
        ex.getMessage(),
        req.getRequestURI()
    );
    return ResponseEntity.status(status).body(body);
  }
}
