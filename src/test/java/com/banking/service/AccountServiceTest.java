
package com.banking.service;
import java.time.LocalDateTime;
import java.util.List;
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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @InjectMocks
    private AccountService accountService;


    // Test 1: Create account successfully
    @Test
    void createAccountSuccessfully() {

        User user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail("test@gmail.com");

        when(userRepository.findByEmail("test@gmail.com"))
                .thenReturn(Optional.of(user));

        when(accountRepository.existsByAccountNumber(anyString()))
                .thenReturn(false);

        when(accountRepository.save(any(Account.class)))
                .thenAnswer(invocation -> {
                    Account account = invocation.getArgument(0);
                    account.setId(1L);
                    return account;
                });

        AccountResponse response =
                accountService.createAccount("test@gmail.com");

        assertNotNull(response);
        assertEquals(1L, response.id());
        assertNotNull(response.accountNumber());
        assertEquals(12, response.accountNumber().length());
        assertEquals(0, BigDecimal.ZERO.compareTo(response.balance()));

        verify(userRepository).findByEmail("test@gmail.com");
        verify(accountRepository).save(any(Account.class));
    }


    // Test 2: Retrieve all accounts belonging to a user
    @Test
    void getMyAccountsSuccessfully() {

        Account account1 = new Account();
        account1.setId(1L);
        account1.setAccountNumber("123456789001");
        account1.setBalance(new BigDecimal("500.00"));

        Account account2 = new Account();
        account2.setId(2L);
        account2.setAccountNumber("123456789002");
        account2.setBalance(new BigDecimal("1000.00"));

        when(userRepository.findByEmail("test@gmail.com"))
                .thenReturn(Optional.of(new User()));

        when(accountRepository.findAllByUser_IdOrderByIdDesc(1L))
                .thenReturn(List.of(account2, account1));

        User user = new User();
        user.setId(1L);
        user.setEmail("test@gmail.com");

        when(userRepository.findByEmail("test@gmail.com"))
                .thenReturn(Optional.of(user));

        List<AccountResponse> responses =
                accountService.getMyAccounts("test@gmail.com");

        assertNotNull(responses);
        assertEquals(2, responses.size());

        assertEquals(2L, responses.get(0).id());
        assertEquals("123456789002",
                responses.get(0).accountNumber());

        assertEquals(1L, responses.get(1).id());

        verify(accountRepository)
                .findAllByUser_IdOrderByIdDesc(1L);
    }


    // Test 3: Retrieve account by ID successfully
    @Test
    void getAccountSuccessfully() {

        User user = new User();
        user.setId(1L);
        user.setEmail("test@gmail.com");

        Account account = new Account();
        account.setId(1L);
        account.setAccountNumber("123456789001");
        account.setBalance(new BigDecimal("500.00"));
        account.setUser(user);

        when(userRepository.findByEmail("test@gmail.com"))
                .thenReturn(Optional.of(user));

        when(accountRepository.findByIdAndUser_Id(1L, 1L))
                .thenReturn(Optional.of(account));

        AccountResponse response =
                accountService.getAccount(1L, "test@gmail.com");

        assertNotNull(response);
        assertEquals(1L, response.id());
        assertEquals("123456789001", response.accountNumber());
        assertEquals(0,
                new BigDecimal("500.00").compareTo(response.balance()));

        verify(accountRepository)
                .findByIdAndUser_Id(1L, 1L);
    }


    // Test 4: Account not found or not owned by user
    @Test
    void getAccountNotFound() {

        User user = new User();
        user.setId(1L);
        user.setEmail("test@gmail.com");

        when(userRepository.findByEmail("test@gmail.com"))
                .thenReturn(Optional.of(user));

        when(accountRepository.findByIdAndUser_Id(99L, 1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> accountService.getAccount(99L, "test@gmail.com")
        );

        verify(accountRepository)
                .findByIdAndUser_Id(99L, 1L);
    }

@Test
void depositSuccessfully() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(1L);
    account.setAccountNumber("123456789001");
    account.setBalance(new BigDecimal("500.00"));
    account.setUser(user);

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUserIdForUpdate(1L, 1L))
            .thenReturn(Optional.of(account));

    when(transactionRepository.save(any(Transaction.class)))
            .thenAnswer(invocation -> {
                Transaction transaction = invocation.getArgument(0);
                transaction.setId(10L);
                return transaction;
            });

    TransactionResponse response = accountService.deposit(
            1L,
            "test@gmail.com",
            new BigDecimal("200.00")
    );

    assertNotNull(response);
    assertEquals(10L, response.transactionId());
    assertEquals(TransactionType.DEPOSIT, response.transactionType());
    assertEquals(TransactionStatus.COMPLETED, response.status());
    assertEquals(0,
            new BigDecimal("200.00").compareTo(response.amount()));

    assertEquals(0,
            new BigDecimal("700.00").compareTo(account.getBalance()));

    verify(accountRepository).save(account);
    verify(transactionRepository).save(any(Transaction.class));
}


@Test
void withdrawSuccessfully() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(1L);
    account.setAccountNumber("123456789001");
    account.setBalance(new BigDecimal("500.00"));
    account.setUser(user);

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUserIdForUpdate(1L, 1L))
            .thenReturn(Optional.of(account));

    when(transactionRepository.save(any(Transaction.class)))
            .thenAnswer(invocation -> {
                Transaction transaction = invocation.getArgument(0);
                transaction.setId(11L);
                return transaction;
            });

    TransactionResponse response = accountService.withdraw(
            1L,
            "test@gmail.com",
            new BigDecimal("200.00")
    );

    assertNotNull(response);
    assertEquals(11L, response.transactionId());
    assertEquals(TransactionType.WITHDRAWAL, response.transactionType());
    assertEquals(TransactionStatus.COMPLETED, response.status());

    assertEquals(0,
            new BigDecimal("300.00").compareTo(account.getBalance()));

    verify(accountRepository).save(account);
    verify(transactionRepository).save(any(Transaction.class));
}


@Test
void withdrawWithInsufficientBalance() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(1L);
    account.setBalance(new BigDecimal("100.00"));
    account.setUser(user);

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUserIdForUpdate(1L, 1L))
            .thenReturn(Optional.of(account));

    assertThrows(
            InsufficientBalanceException.class,
            () -> accountService.withdraw(
                    1L,
                    "test@gmail.com",
                    new BigDecimal("500.00")
            )
    );

    // No balance update or transaction should be saved
    verify(accountRepository, never()).save(any(Account.class));
    verify(transactionRepository, never()).save(any(Transaction.class));
}


@Test
void depositTransactionDetailsAreSavedCorrectly() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(1L);
    account.setBalance(new BigDecimal("100.00"));
    account.setUser(user);

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUserIdForUpdate(1L, 1L))
            .thenReturn(Optional.of(account));

    when(transactionRepository.save(any(Transaction.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

    accountService.deposit(
            1L,
            "test@gmail.com",
            new BigDecimal("50.00")
    );

    verify(transactionRepository).save(argThat(transaction ->
            transaction.getTransactionType() == TransactionType.DEPOSIT
            && transaction.getStatus() == TransactionStatus.COMPLETED
            && transaction.getSenderAccount() == null
            && transaction.getReceiverAccount().getId().equals(1L)
            && transaction.getAmount().compareTo(
                    new BigDecimal("50.00")) == 0
    ));
}

@Test
void transferSuccessfully() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account sender = new Account();
    sender.setId(1L);
    sender.setAccountNumber("111111111111");
    sender.setBalance(new BigDecimal("1000.00"));
    sender.setUser(user);

    Account receiver = new Account();
    receiver.setId(2L);
    receiver.setAccountNumber("222222222222");
    receiver.setBalance(new BigDecimal("500.00"));

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByAccountNumber("222222222222"))
            .thenReturn(Optional.of(receiver));

    when(accountRepository.findByIdForUpdate(1L))
            .thenReturn(Optional.of(sender));

    when(accountRepository.findByIdForUpdate(2L))
            .thenReturn(Optional.of(receiver));

    when(transactionRepository.save(any(Transaction.class)))
            .thenAnswer(invocation -> {
                Transaction transaction = invocation.getArgument(0);
                transaction.setId(20L);
                return transaction;
            });

    TransferRequest request = new TransferRequest(
            "222222222222",
            new BigDecimal("200.00")
    );

    TransactionResponse response = accountService.transfer(
            1L,
            "test@gmail.com",
            request
    );

    assertNotNull(response);
    assertEquals(20L, response.transactionId());
    assertEquals(TransactionType.TRANSFER, response.transactionType());
    assertEquals(TransactionStatus.COMPLETED, response.status());

    assertEquals(0,
            new BigDecimal("800.00").compareTo(sender.getBalance()));

    assertEquals(0,
            new BigDecimal("700.00").compareTo(receiver.getBalance()));

    verify(accountRepository).save(sender);
    verify(accountRepository).save(receiver);
    verify(transactionRepository).save(any(Transaction.class));
}


@Test
void transferWithInsufficientBalance() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account sender = new Account();
    sender.setId(1L);
    sender.setAccountNumber("111111111111");
    sender.setBalance(new BigDecimal("100.00"));
    sender.setUser(user);

    Account receiver = new Account();
    receiver.setId(2L);
    receiver.setAccountNumber("222222222222");
    receiver.setBalance(new BigDecimal("500.00"));

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByAccountNumber("222222222222"))
            .thenReturn(Optional.of(receiver));

    when(accountRepository.findByIdForUpdate(1L))
            .thenReturn(Optional.of(sender));

    when(accountRepository.findByIdForUpdate(2L))
            .thenReturn(Optional.of(receiver));

    TransferRequest request = new TransferRequest(
            "222222222222",
            new BigDecimal("500.00")
    );

    assertThrows(
            InsufficientBalanceException.class,
            () -> accountService.transfer(1L, "test@gmail.com", request)
    );

    assertEquals(0,
            new BigDecimal("100.00").compareTo(sender.getBalance()));

    assertEquals(0,
            new BigDecimal("500.00").compareTo(receiver.getBalance()));

    verify(accountRepository, never()).save(any(Account.class));
    verify(transactionRepository, never()).save(any(Transaction.class));
}


@Test
void transferToSameAccount() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(1L);
    account.setAccountNumber("111111111111");
    account.setBalance(new BigDecimal("1000.00"));
    account.setUser(user);

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByAccountNumber("111111111111"))
            .thenReturn(Optional.of(account));

    TransferRequest request = new TransferRequest(
            "111111111111",
            new BigDecimal("200.00")
    );

    assertThrows(
            IllegalArgumentException.class,
            () -> accountService.transfer(1L, "test@gmail.com", request)
    );

    verify(accountRepository, never()).save(any(Account.class));
    verify(transactionRepository, never()).save(any(Transaction.class));
}


@Test
void transferToNonExistingReceiver() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByAccountNumber("999999999999"))
            .thenReturn(Optional.empty());

    TransferRequest request = new TransferRequest(
            "999999999999",
            new BigDecimal("200.00")
    );

    assertThrows(
            ResourceNotFoundException.class,
            () -> accountService.transfer(1L, "test@gmail.com", request)
    );

    verify(accountRepository, never()).save(any(Account.class));
    verify(transactionRepository, never()).save(any(Transaction.class));
}

@Test
void getTransactionHistorySuccessfully() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(1L);
    account.setAccountNumber("111111111111");
    account.setBalance(new BigDecimal("500.00"));
    account.setUser(user);

    Transaction deposit = new Transaction();
    deposit.setId(1L);
    deposit.setTransactionType(TransactionType.DEPOSIT);
    deposit.setAmount(new BigDecimal("500.00"));
    deposit.setReceiverAccount(account);
    deposit.setStatus(TransactionStatus.COMPLETED);
    deposit.setCreatedAt(LocalDateTime.now());

    Transaction withdrawal = new Transaction();
    withdrawal.setId(2L);
    withdrawal.setTransactionType(TransactionType.WITHDRAWAL);
    withdrawal.setAmount(new BigDecimal("100.00"));
    withdrawal.setSenderAccount(account);
    withdrawal.setStatus(TransactionStatus.COMPLETED);
    withdrawal.setCreatedAt(LocalDateTime.now().minusMinutes(5));

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUser_Id(1L, 1L))
            .thenReturn(Optional.of(account));

    when(transactionRepository
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(1L, 1L))
            .thenReturn(List.of(deposit, withdrawal));

    List<TransactionResponse> response =
            accountService.getTransactionHistory(1L, "test@gmail.com");

    assertEquals(2, response.size());

    assertEquals(1L, response.get(0).transactionId());
    assertEquals(TransactionType.DEPOSIT, response.get(0).transactionType());

    assertEquals(2L, response.get(1).transactionId());
    assertEquals(TransactionType.WITHDRAWAL, response.get(1).transactionType());

    verify(transactionRepository)
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(1L, 1L);
}


@Test
void getTransactionHistoryWhenNoTransactions() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(1L);
    account.setUser(user);

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUser_Id(1L, 1L))
            .thenReturn(Optional.of(account));

    when(transactionRepository
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(1L, 1L))
            .thenReturn(List.of());

    List<TransactionResponse> response =
            accountService.getTransactionHistory(1L, "test@gmail.com");

    assertNotNull(response);
    assertTrue(response.isEmpty());
}


@Test
void getTransactionHistoryForAnotherUsersAccount() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUser_Id(2L, 1L))
            .thenReturn(Optional.empty());

    assertThrows(
            ResourceNotFoundException.class,
            () -> accountService.getTransactionHistory(2L, "test@gmail.com")
    );

    verify(transactionRepository, never())
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(
                    anyLong(), anyLong());
}


@Test
void getTransactionHistoryCallsRepositoryWithCorrectAccountId() {

    User user = new User();
    user.setId(1L);
    user.setEmail("test@gmail.com");

    Account account = new Account();
    account.setId(5L);
    account.setUser(user);

    when(userRepository.findByEmail("test@gmail.com"))
            .thenReturn(Optional.of(user));

    when(accountRepository.findByIdAndUser_Id(5L, 1L))
            .thenReturn(Optional.of(account));

    when(transactionRepository
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(5L, 5L))
            .thenReturn(List.of());

    accountService.getTransactionHistory(5L, "test@gmail.com");

    verify(transactionRepository)
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(5L, 5L);
}

}
