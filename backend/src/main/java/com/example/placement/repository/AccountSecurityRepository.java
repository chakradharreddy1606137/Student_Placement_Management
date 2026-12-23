package com.example.placement.repository;

import com.example.placement.model.AccountSecurity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface AccountSecurityRepository extends JpaRepository<AccountSecurity, Long> {

    @Query("SELECT s.loginsValidFrom FROM AccountSecurity s WHERE s.userId = :userId")
    Optional<Long> findLoginsValidFrom(@Param("userId") Long userId);

    /** Returns 1 only for the first use of a code, even if two devices send it together. */
    @Transactional
    @Modifying(clearAutomatically = true)
    @Query("UPDATE AccountSecurity s SET s.lastTotpStep = :step WHERE s.userId = :userId AND s.lastTotpStep < :step")
    int useTotpStep(@Param("userId") Long userId, @Param("step") long step);

    /** Returns 1 only for the first use of a recovery code. */
    @Transactional
    @Modifying(clearAutomatically = true)
    @Query(value = "UPDATE account_security SET recovery_codes = REPLACE(recovery_codes, :hash, '') "
            + "WHERE user_id = :userId AND INSTR(recovery_codes, :hash) > 0", nativeQuery = true)
    int useRecoveryCode(@Param("userId") Long userId, @Param("hash") String hash);

    @Transactional
    @Modifying
    @Query("DELETE FROM AccountSecurity s WHERE s.userId NOT IN (SELECT u.id FROM User u)")
    void deleteForMissingUsers();
}
