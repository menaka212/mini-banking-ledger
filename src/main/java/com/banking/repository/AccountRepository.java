
package com.banking.repository;

import com.banking.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    boolean existsByAccountNumber(String accountNumber);

    Optional<Account> findByIdAndUser_Id(Long accountId, Long userId);

    List<Account> findAllByUser_IdOrderByIdDesc(Long userId);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT a FROM Account a WHERE a.id = :accountId AND a.user.id = :userId")
Optional<Account> findByIdAndUserIdForUpdate(
        @Param("accountId") Long accountId,
        @Param("userId") Long userId
);
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT a FROM Account a WHERE a.accountNumber = :accountNumber")
Optional<Account> findByAccountNumberForUpdate(
        @Param("accountNumber") String accountNumber
);
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT a FROM Account a WHERE a.id = :accountId")
Optional<Account> findByIdForUpdate(
        @Param("accountId") Long accountId
);
}
