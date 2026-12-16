package com.banking.dto;

public record RegisterResponse(
        Long userId,
        String name,
        String email,
        String message
) {}