
package com.banking.service;
import com.banking.dto.AccountResponse;
import com.banking.dto.TransferRequest;
import com.banking.dto.TransactionResponse;
import com.banking.entity.Transaction;
import com.banking.enums.TransactionType;
import com.banking.enums.TransactionStatus;
import com.banking.exception.ResourceNotFoundException;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.springframework.transaction.annotation.Propagation;
import static org.junit.jupiter.api.Assertions.*;
import java.math.BigDecimal;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.junit.jupiter.api.Test;
import com.banking.entity.User;
import java.util.UUID;
import com.banking.entity.Account;
import com.banking.repository.UserRepository;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionRepository;
import com.banking.exception.InsufficientBalanceException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AccountServiceIntegrationTest {

    @Autowired
    private AccountService accountService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
private PlatformTransactionManager transactionManager;
    
private User createTestUser() {

    User user = new User();
    user.setName("Bank Test User");
    user.setEmail("banktest-" + UUID.randomUUID() + "@gmail.com");
    user.setPassword("hashed-password");

    return userRepository.save(user);
}

@Test
    void createAccountSuccessfullyInDatabase() {

        User user = createTestUser();

        var response = accountService.createAccount(user.getEmail());

        assertNotNull(response);
        assertNotNull(response.id());
        assertNotNull(response.accountNumber());

        Account savedAccount = accountRepository
                .findById(response.id())
                .orElseThrow();

        assertEquals(user.getId(), savedAccount.getUser().getId());

        assertEquals(
                0,
                BigDecimal.ZERO.compareTo(savedAccount.getBalance())
        );

        assertEquals(12, savedAccount.getAccountNumber().length());
    }

    @Test
void depositSuccessfullyInDatabase() {

    User user = createTestUser();

    AccountResponse accountResponse =
            accountService.createAccount(user.getEmail());

    accountService.deposit(
            accountResponse.id(),
            user.getEmail(),
            new BigDecimal("500.00")
    );

    Account updatedAccount = accountRepository
            .findById(accountResponse.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("500.00")
                    .compareTo(updatedAccount.getBalance())
    );

    assertEquals(
            1,
            getTransactionsForAccount(accountResponse.id()).size()
    );
}

@Test
void withdrawSuccessfullyInDatabase() {

    User user = createTestUser();

    AccountResponse accountResponse =
            accountService.createAccount(user.getEmail());

    accountService.deposit(
            accountResponse.id(),
            user.getEmail(),
            new BigDecimal("500.00")
    );

    accountService.withdraw(
            accountResponse.id(),
            user.getEmail(),
            new BigDecimal("200.00")
    );

    Account updatedAccount = accountRepository
            .findById(accountResponse.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("300.00")
                    .compareTo(updatedAccount.getBalance())
    );

    List<Transaction> transactions =
            getTransactionsForAccount(accountResponse.id());

    assertEquals(2, transactions.size());

    Transaction withdrawal = transactions.stream()
            .filter(transaction ->
                    transaction.getTransactionType()
                            == TransactionType.WITHDRAWAL)
            .findFirst()
            .orElseThrow();

    assertEquals(
            TransactionStatus.COMPLETED,
            withdrawal.getStatus()
    );

    assertEquals(
            0,
            new BigDecimal("200.00")
                    .compareTo(withdrawal.getAmount())
    );

    assertEquals(
            accountResponse.id(),
            withdrawal.getSenderAccount().getId()
    );
}

@Test
void withdrawWithInsufficientBalanceInDatabase() {

    User user = createTestUser();

    AccountResponse account =
            accountService.createAccount(user.getEmail());

    accountService.deposit(
            account.id(),
            user.getEmail(),
            new BigDecimal("500.00")
    );

    assertThrows(
            InsufficientBalanceException.class,
            () -> accountService.withdraw(
                    account.id(),
                    user.getEmail(),
                    new BigDecimal("600.00")
            )
    );

    Account updatedAccount = accountRepository
            .findById(account.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("500.00")
                    .compareTo(updatedAccount.getBalance())
    );

    List<Transaction> transactions =
            getTransactionsForAccount(account.id());

    assertEquals(1, transactions.size());

    assertEquals(
            TransactionType.DEPOSIT,
            transactions.get(0).getTransactionType()
    );
}
@Test
void transferSuccessfullyInDatabase() {

    // Arrange: Create sender and receiver users
    User senderUser = createTestUser();

    User receiverUser = new User();
    receiverUser.setName("Receiver Test User");
    receiverUser.setEmail("receiver@gmail.com");
    receiverUser.setPassword("hashed-password");
    receiverUser = userRepository.save(receiverUser);

    // Create accounts
    AccountResponse senderAccount = accountService.createAccount(
            senderUser.getEmail()
    );

    AccountResponse receiverAccount = accountService.createAccount(
            receiverUser.getEmail()
    );

    // Deposit 1000 into sender account
    accountService.deposit(
            senderAccount.id(),
            senderUser.getEmail(),
            new BigDecimal("1000.00")
    );

    // Act: Transfer 300 to receiver
    TransferRequest request = new TransferRequest(
            receiverAccount.accountNumber(),
            new BigDecimal("300.00")
    );

    TransactionResponse response = accountService.transfer(
            senderAccount.id(),
            senderUser.getEmail(),
            request
    );

    // Assert: Verify sender balance
    Account updatedSender = accountRepository
            .findById(senderAccount.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("700.00").compareTo(updatedSender.getBalance())
    );

    // Assert: Verify receiver balance
    Account updatedReceiver = accountRepository
            .findById(receiverAccount.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("300.00").compareTo(updatedReceiver.getBalance())
    );

    // Assert: Verify transaction response
    assertNotNull(response.transactionId());
    assertEquals(TransactionType.TRANSFER, response.transactionType());
    assertEquals(
            0,
            new BigDecimal("300.00").compareTo(response.amount())
    );
    assertEquals(TransactionStatus.COMPLETED, response.status());

    // Verify transaction persisted in database
    Transaction transferTransaction = transactionRepository
            .findById(response.transactionId())
            .orElseThrow();

    assertEquals(
            TransactionType.TRANSFER,
            transferTransaction.getTransactionType()
    );

    assertEquals(
            senderAccount.id(),
            transferTransaction.getSenderAccount().getId()
    );

    assertEquals(
            receiverAccount.id(),
            transferTransaction.getReceiverAccount().getId()
    );
}

@Test
void transferWithInsufficientBalanceInDatabase() {

    // Arrange: Create sender and receiver
    User senderUser = createTestUser();

    User receiverUser = new User();
    receiverUser.setName("Receiver Test User");
    receiverUser.setEmail("receiver-" + UUID.randomUUID() + "@gmail.com");
    receiverUser.setPassword("hashed-password");
    receiverUser = userRepository.save(receiverUser);

    AccountResponse senderAccount = accountService.createAccount(
            senderUser.getEmail()
    );

    AccountResponse receiverAccount = accountService.createAccount(
            receiverUser.getEmail()
    );

    // Deposit only 200 into sender account
    accountService.deposit(
            senderAccount.id(),
            senderUser.getEmail(),
            new BigDecimal("200.00")
    );

    // Attempt to transfer 500
    TransferRequest request = new TransferRequest(
            receiverAccount.accountNumber(),
            new BigDecimal("500.00")
    );

    assertThrows(
            InsufficientBalanceException.class,
            () -> accountService.transfer(
                    senderAccount.id(),
                    senderUser.getEmail(),
                    request
            )
    );

    // Verify sender balance remains unchanged
    Account updatedSender = accountRepository
            .findById(senderAccount.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("200.00")
                    .compareTo(updatedSender.getBalance())
    );

    // Verify receiver balance remains unchanged
    Account updatedReceiver = accountRepository
            .findById(receiverAccount.id())
            .orElseThrow();

    assertEquals(
            0,
            BigDecimal.ZERO.compareTo(updatedReceiver.getBalance())
    );

    // Verify only the deposit exists for the sender
    List<Transaction> transactions =
            getTransactionsForAccount(senderAccount.id());

    assertEquals(1, transactions.size());

    assertEquals(
            TransactionType.DEPOSIT,
            transactions.get(0).getTransactionType()
    );
}

@Test
void transferToSameAccountShouldFail() {

    User user = createTestUser();

    AccountResponse account =
            accountService.createAccount(user.getEmail());

    accountService.deposit(
            account.id(),
            user.getEmail(),
            new BigDecimal("500.00")
    );

    TransferRequest request = new TransferRequest(
            account.accountNumber(),
            new BigDecimal("100.00")
    );

    assertThrows(
            IllegalArgumentException.class,
            () -> accountService.transfer(
                    account.id(),
                    user.getEmail(),
                    request
            )
    );

    Account updatedAccount = accountRepository
            .findById(account.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("500.00")
                    .compareTo(updatedAccount.getBalance())
    );

    List<Transaction> transactions =
            getTransactionsForAccount(account.id());

    assertEquals(1, transactions.size());

    assertEquals(
            TransactionType.DEPOSIT,
            transactions.get(0).getTransactionType()
    );
}
@Test
void transferToNonExistingReceiverShouldFail() {

    User user = createTestUser();

    AccountResponse account =
            accountService.createAccount(user.getEmail());

    accountService.deposit(
            account.id(),
            user.getEmail(),
            new BigDecimal("500.00")
    );

    TransferRequest request = new TransferRequest(
            "999999999999",
            new BigDecimal("100.00")
    );

    assertThrows(
            ResourceNotFoundException.class,
            () -> accountService.transfer(
                    account.id(),
                    user.getEmail(),
                    request
            )
    );

    Account updatedAccount = accountRepository
            .findById(account.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("500.00")
                    .compareTo(updatedAccount.getBalance())
    );

    List<Transaction> transactions =
            getTransactionsForAccount(account.id());

    assertEquals(1, transactions.size());

    assertEquals(
            TransactionType.DEPOSIT,
            transactions.get(0).getTransactionType()
    );
}
@Test
void transactionHistoryShouldReturnAllTransactions() {

    User user = createTestUser();

    AccountResponse account = accountService.createAccount(user.getEmail());

    accountService.deposit(
            account.id(),
            user.getEmail(),
            new BigDecimal("1000.00")
    );

    accountService.withdraw(
            account.id(),
            user.getEmail(),
            new BigDecimal("200.00")
    );

    List<TransactionResponse> history =
            accountService.getTransactionHistory(
                    account.id(),
                    user.getEmail()
            );

    assertEquals(2, history.size());

    assertTrue(history.stream().anyMatch(
            transaction ->
                    transaction.transactionType() == TransactionType.DEPOSIT
    ));

    assertTrue(history.stream().anyMatch(
            transaction ->
                    transaction.transactionType() == TransactionType.WITHDRAWAL
    ));
}


@Test
void transactionHistoryShouldBeEmptyForNewAccount() {

    User user = createTestUser();

    AccountResponse account = accountService.createAccount(user.getEmail());

    List<TransactionResponse> history =
            accountService.getTransactionHistory(
                    account.id(),
                    user.getEmail()
            );

    assertNotNull(history);
    assertTrue(history.isEmpty());
}



@Test
void transactionHistoryShouldRejectAnotherUsersAccount() {

    User accountOwner = createTestUser();

    User anotherUser = new User();
    anotherUser.setName("Another Test User");
    anotherUser.setEmail("anotheruser@gmail.com");
    anotherUser.setPassword("hashed-password");

    User savedAnotherUser = userRepository.save(anotherUser);

    AccountResponse account = accountService.createAccount(
            accountOwner.getEmail()
    );

    assertThrows(
            ResourceNotFoundException.class,
            () -> accountService.getTransactionHistory(
                    account.id(),
                    savedAnotherUser.getEmail()
            )
    );
}

@Test
void failedTransferShouldNotModifyDatabase() {

    // Arrange: Create test users and accounts
    User senderUser = createTestUser();

    User receiverUser = new User();
    receiverUser.setName("Rollback Receiver");
    receiverUser.setEmail(
            "rollbackreceiver-" + UUID.randomUUID() + "@gmail.com"
    );
    receiverUser.setPassword("hashed-password");
    receiverUser = userRepository.save(receiverUser);

    AccountResponse sender = accountService.createAccount(
            senderUser.getEmail()
    );

    AccountResponse receiver = accountService.createAccount(
            receiverUser.getEmail()
    );

    accountService.deposit(
            sender.id(),
            senderUser.getEmail(),
            new BigDecimal("500.00")
    );

    // Act: Execute transfer in an independent transaction
    TransactionTemplate transactionTemplate =
            new TransactionTemplate(transactionManager);

    assertThrows(
            InsufficientBalanceException.class,
            () -> transactionTemplate.execute(status -> {

                accountService.transfer(
                        sender.id(),
                        senderUser.getEmail(),
                        new TransferRequest(
                                receiver.accountNumber(),
                                new BigDecimal("600.00")
                        )
                );

                return null;
            })
    );

    // Assert: Verify actual database state in a new transaction
    transactionTemplate.execute(status -> {

        Account updatedSender = accountRepository
                .findById(sender.id())
                .orElseThrow();

        Account updatedReceiver = accountRepository
                .findById(receiver.id())
                .orElseThrow();

        assertEquals(
                0,
                new BigDecimal("500.00")
                        .compareTo(updatedSender.getBalance())
        );

        assertEquals(
                0,
                BigDecimal.ZERO.compareTo(updatedReceiver.getBalance())
        );

        // Only the original deposit should exist for the sender
        List<Transaction> transactions =
                getTransactionsForAccount(sender.id());

        assertEquals(1, transactions.size());

        assertEquals(
                TransactionType.DEPOSIT,
                transactions.get(0).getTransactionType()
        );

        return null;
    });
}
@Test
@Transactional(propagation = Propagation.NOT_SUPPORTED)
void concurrentWithdrawalsShouldNotOverdrawAccount() throws Exception {

    // Arrange: Create user and account
    User user = createTestUser();

    AccountResponse account = accountService.createAccount(
            user.getEmail()
    );

    // Commit the initial deposit so both threads can see it
    TransactionTemplate transactionTemplate =
            new TransactionTemplate(transactionManager);

    transactionTemplate.execute(status -> {
        accountService.deposit(
                account.id(),
                user.getEmail(),
                new BigDecimal("1000.00")
        );
        return null;
    });

    // Two threads will attempt withdrawal simultaneously
    ExecutorService executor = Executors.newFixedThreadPool(2);

    CountDownLatch ready = new CountDownLatch(2);
    CountDownLatch start = new CountDownLatch(1);

    try {
        Future<Boolean> firstWithdrawal = executor.submit(() -> {

            ready.countDown();
            start.await();

            try {
                transactionTemplate.execute(status -> {
                    accountService.withdraw(
                            account.id(),
                            user.getEmail(),
                            new BigDecimal("700.00")
                    );
                    return null;
                });

                return true;

            } catch (InsufficientBalanceException exception) {
                return false;
            }
        });

        Future<Boolean> secondWithdrawal = executor.submit(() -> {

            ready.countDown();
            start.await();

            try {
                transactionTemplate.execute(status -> {
                    accountService.withdraw(
                            account.id(),
                            user.getEmail(),
                            new BigDecimal("700.00")
                    );
                    return null;
                });

                return true;

            } catch (InsufficientBalanceException exception) {
                return false;
            }
        });

        // Wait until both threads are ready
        assertTrue(ready.await(10, TimeUnit.SECONDS));

        // Release both threads together
        start.countDown();

        boolean firstResult = firstWithdrawal.get(30, TimeUnit.SECONDS);
        boolean secondResult = secondWithdrawal.get(30, TimeUnit.SECONDS);

        // Exactly one withdrawal must succeed
        assertNotEquals(firstResult, secondResult);

    } finally {
        start.countDown();
        executor.shutdownNow();
        assertTrue(executor.awaitTermination(10, TimeUnit.SECONDS));
    }

    // Verify final account balance
    Account updatedAccount = accountRepository
            .findById(account.id())
            .orElseThrow();

    assertEquals(
            0,
            new BigDecimal("300.00")
                    .compareTo(updatedAccount.getBalance())
    );

    // Verify only one withdrawal was recorded
    List<Transaction> accountTransactions =
        getTransactionsForAccount(account.id());

long withdrawalCount = accountTransactions.stream()
        .filter(transaction ->
                transaction.getTransactionType()
                        == TransactionType.WITHDRAWAL)
        .count();

assertEquals(1, withdrawalCount);

// One deposit + one successful withdrawal
assertEquals(2, accountTransactions.size());
}

private List<Transaction> getTransactionsForAccount(Long accountId) {

    return transactionRepository
            .findBySenderAccount_IdOrReceiverAccount_IdOrderByCreatedAtDesc(
                    accountId,
                    accountId
            );
}

}
