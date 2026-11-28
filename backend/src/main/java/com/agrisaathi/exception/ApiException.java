package com.agrisaathi.exception;

import org.springframework.http.HttpStatus;

/** Thrown by services when a request can't be fulfilled for a known,
 * client-facing reason. Caught and formatted by the RestControllerAdvice
 * added in Phase 5 — until then Spring's default error body is used, but
 * the HTTP status is already correct. */
public class ApiException extends RuntimeException {
    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
