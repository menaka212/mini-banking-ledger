
package com.banking.service;

import com.banking.dto.AccountResponse;
import com.banking.dto.TransactionResponse;
import com.banking.dto.TransferRequest;
import com.banking.entity.Account;
import com.banking.entity.Transaction;
import com.banking.entity.User;
import com.banking.enums.TransactionStatus;
import com.banking.enums.TransactionType;
import com.banking.exception.InsufficientBalanceException;
import com.banking.exception.ResourceNotFoundException;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionRepository;
import com.banking.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    private final SecureRandom random = new SecureRandom();

    public AccountService(AccountRepository accountRepository,
                          UserRepository userRepository,
                          TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public AccountResponse createAccount(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String accountNumber;
        do {
            accountNumber = String.format("%012d",
                    random.nextLong(1_000_000_000_000L));
        } while (accountRepository.existsByAccountNumber(accountNumber));

        Account account = new Account();
        account.setAccountNumber(accountNumber);
        account.setBalance(BigDecimal.ZERO);
        account.setUser(user);

        Account savedAccount = accountRepository.save(account);

        return new AccountResponse(
                savedAccount.getId(),
                savedAccount.getAccountNumber(),
                savedAccount.getBalance()
        );
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> getMyAccounts(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return accountRepository.findAllByUser_IdOrderByIdDesc(user.getId())
                .stream()
                .map(account -> new AccountResponse(
                        account.getId(),
                        account.getAccountNumber(),
                        account.getBalance()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(Long accountId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Account account = accountRepository
                .findByIdAndUser_Id(accountId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        return new AccountResponse(
                account.getId(),
                account.getAccountNumber(),
                account.getBalance()
        );
    }

    // Deposit money into an account
    @Transactional
    public TransactionResponse deposit(
            Long accountId,
            String email,
            BigDecimal amount) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Account account = accountRepository
                .findByIdAndUserIdForUpdate(accountId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        account.setBalance(account.getBalance().add(amount));

        Transaction transaction = new Transaction();
        transaction.setTransactionType(TransactionType.DEPOSIT);
        transaction.setAmount(amount);
        transaction.setReceiverAccount(account);
        transaction.setStatus(TransactionStatus.COMPLETED);

        accountRepository.save(account);
        Transaction savedTransaction =
                transactionRepository.save(transaction);

        return new TransactionResponse(
                savedTransaction.getId(),
                savedTransaction.getTransactionType(),
                savedTransaction.getAmount(),
                savedTransaction.getStatus(),
                savedTransaction.getCreatedAt()
        );
    }

@Transactional
public TransactionResponse withdraw(
        Long accountId,
        String email,
        BigDecimal amount) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // Lock the account row
    Account account = accountRepository
            .findByIdAndUserIdForUpdate(accountId, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

    // Check available balance
    if (account.getBalance().compareTo(amount) < 0) {
        throw new InsufficientBalanceException("Insufficient account balance");
    }

    // Deduct the withdrawal amount
    account.setBalance(account.getBalance().subtract(amount));

    // Create transaction record
    Transaction transaction = new Transaction();
    transaction.setTransactionType(TransactionType.WITHDRAWAL);
    transaction.setAmount(amount);
    transaction.setSenderAccount(account);
    transaction.setStatus(TransactionStatus.COMPLETED);

    accountRepository.save(account);

    Transaction savedTransaction =
            transactionRepository.save(transaction);

    return new TransactionResponse(
            savedTransaction.getId(),
            savedTransaction.getTransactionType(),
            savedTransaction.getAmount(),
            savedTransaction.getStatus(),
            savedTransaction.getCreatedAt()
    );
}

@Transactional(readOnly = true)
public List<TransactionResponse> getTransactionHistory(
        Long accountId,
        String email) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // Verify account ownership
    accountRepository.findByIdAndUser_Id(accountId, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

    // Fetch transactions involving this account
    return transactionRepository
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(
                    accountId, accountId)
            .stream()
            .map(transaction -> new TransactionResponse(
                    transaction.getId(),
                    transaction.getTransactionType(),
                    transaction.getAmount(),
                    transaction.getStatus(),
                    transaction.getCreatedAt()
            ))
            .toList();
}
@Transactional
public TransactionResponse transfer(
        Long senderAccountId,
        String email,
        TransferRequest request) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // Find receiver first to determine its account ID
    Account receiverReference = accountRepository
            .findByAccountNumber(request.receiverAccountNumber())
            .orElseThrow(() -> new ResourceNotFoundException("Receiver account not found"));

    Long receiverAccountId = receiverReference.getId();

    // Prevent transferring to the same account
    if (senderAccountId.equals(receiverAccountId)) {
        throw new IllegalArgumentException(
                "Cannot transfer to the same account");
    }

    Account sender;
    Account receiver;

    // Always acquire locks in ascending account ID order
    if (senderAccountId < receiverAccountId) {

        sender = accountRepository.findByIdForUpdate(senderAccountId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender account not found"));

        receiver = accountRepository.findByIdForUpdate(receiverAccountId)
                .orElseThrow(() -> new ResourceNotFoundException("Receiver account not found"));

    } else {

        receiver = accountRepository.findByIdForUpdate(receiverAccountId)
                .orElseThrow(() -> new ResourceNotFoundException("Receiver account not found"));

        sender = accountRepository.findByIdForUpdate(senderAccountId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender account not found"));
    }

    // Verify that the sender belongs to the authenticated user
    if (!sender.getUser().getId().equals(user.getId())) {
        throw new ResourceNotFoundException("Account not found");
    }

    // Check sender balance
    BigDecimal amount = request.amount();

    if (sender.getBalance().compareTo(amount) < 0) {
        throw new InsufficientBalanceException(
                "Insufficient account balance");
    }

    // Debit sender and credit receiver
    sender.setBalance(sender.getBalance().subtract(amount));
    receiver.setBalance(receiver.getBalance().add(amount));

    accountRepository.save(sender);
    accountRepository.save(receiver);

    // Create transaction record
    Transaction transaction = new Transaction();
    transaction.setTransactionType(TransactionType.TRANSFER);
    transaction.setAmount(amount);
    transaction.setSenderAccount(sender);
    transaction.setReceiverAccount(receiver);
    transaction.setStatus(TransactionStatus.COMPLETED);

    Transaction savedTransaction = transactionRepository.save(transaction);

    return new TransactionResponse(
            savedTransaction.getId(),
            savedTransaction.getTransactionType(),
            savedTransaction.getAmount(),
            savedTransaction.getStatus(),
            savedTransaction.getCreatedAt()
    );
}
}
