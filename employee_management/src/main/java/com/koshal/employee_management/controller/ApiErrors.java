package com.koshal.employee_management.controller;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiErrors {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail invalid(MethodArgumentNotValidException ex) {

        var error = ex.getBindingResult().getFieldErrors().get(0);

        return ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                error.getField() + " " + error.getDefaultMessage()
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail conflict() {

        return ProblemDetail.forStatusAndDetail(
                HttpStatus.CONFLICT,
                "Duplicate value or database constraint violation"
        );
    }
}
