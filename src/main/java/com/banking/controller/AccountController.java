
package com.banking.controller;

import com.banking.dto.AccountResponse;
import com.banking.dto.DepositRequest;
import com.banking.dto.TransactionResponse;
import com.banking.dto.TransferRequest;
import com.banking.dto.WithdrawalRequest;
import com.banking.service.AccountService;

import jakarta.validation.Valid;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @Operation(
            summary = "Create a bank account",
            description = "Creates a new bank account for the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Account created successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping
    public ResponseEntity<AccountResponse> createAccount(
            Authentication authentication) {

        String email = authentication.getName();

        AccountResponse response =
                accountService.createAccount(email);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Operation(
            summary = "Get all bank accounts",
            description = "Retrieves all bank accounts belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Accounts retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<AccountResponse>> getMyAccounts(
            Authentication authentication) {

        String email = authentication.getName();

        List<AccountResponse> accounts =
                accountService.getMyAccounts(email);

        return ResponseEntity.ok(accounts);
    }

    @Operation(
            summary = "Get account by ID",
            description = "Retrieves a specific bank account owned by the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Account retrieved successfully"),
            @ApiResponse(responseCode = "404", description = "Account not found"),
            @ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @GetMapping("/{accountId}")
    public ResponseEntity<AccountResponse> getAccount(
            @PathVariable Long accountId,
            Authentication authentication) {

        String email = authentication.getName();

        AccountResponse response =
                accountService.getAccount(accountId, email);

        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Deposit money",
            description = "Deposits money into the specified bank account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Deposit successful"),
            @ApiResponse(responseCode = "400", description = "Invalid deposit amount"),
            @ApiResponse(responseCode = "404", description = "Account not found"),
            @ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @PostMapping("/{accountId}/deposit")
    public ResponseEntity<TransactionResponse> deposit(
            @PathVariable Long accountId,
            @Valid @RequestBody DepositRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        TransactionResponse response =
                accountService.deposit(
                        accountId,
                        email,
                        request.amount()
                );

        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Withdraw money",
            description = "Withdraws money from the specified bank account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Withdrawal successful"),
            @ApiResponse(responseCode = "400", description = "Invalid amount or insufficient balance"),
            @ApiResponse(responseCode = "404", description = "Account not found"),
            @ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @PostMapping("/{accountId}/withdraw")
    public ResponseEntity<TransactionResponse> withdraw(
            @PathVariable Long accountId,
            @Valid @RequestBody WithdrawalRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        TransactionResponse response =
                accountService.withdraw(
                        accountId,
                        email,
                        request.amount()
                );

        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Get transaction history",
            description = "Retrieves transaction history for the specified bank account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Transaction history retrieved successfully"),
            @ApiResponse(responseCode = "404", description = "Account not found"),
            @ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @GetMapping("/{accountId}/transactions")
    public ResponseEntity<List<TransactionResponse>> getTransactionHistory(
            @PathVariable Long accountId,
            Authentication authentication) {

        String email = authentication.getName();

        List<TransactionResponse> transactions =
                accountService.getTransactionHistory(accountId, email);

        return ResponseEntity.ok(transactions);
    }

    @Operation(
            summary = "Transfer money",
            description = "Transfers money from the authenticated user's account to another bank account."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Transfer successful"),
            @ApiResponse(responseCode = "400", description = "Invalid transfer or insufficient balance"),
            @ApiResponse(responseCode = "404", description = "Sender or receiver account not found"),
            @ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @PostMapping("/{accountId}/transfer")
    public ResponseEntity<TransactionResponse> transfer(
            @PathVariable Long accountId,
            @Valid @RequestBody TransferRequest request,
            Principal principal) {

        TransactionResponse response = accountService.transfer(
                accountId,
                principal.getName(),
                request
        );

        return ResponseEntity.ok(response);
    }
}
