
package com.banking.dto;

import com.banking.enums.TransactionStatus;
import com.banking.enums.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransactionResponse(
        Long transactionId,
        TransactionType transactionType,
        BigDecimal amount,
        TransactionStatus status,
        LocalDateTime createdAt
) {}
