package com.example.placement.repository;

import com.example.placement.model.EmailCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface EmailCodeRepository extends JpaRepository<EmailCode, String> {

    /** Counts a try before the code is checked, so parallel guesses cannot exceed the limit. */
    @Transactional
    @Modifying(clearAutomatically = true)
    @Query("UPDATE EmailCode c SET c.attemptsLeft = c.attemptsLeft - 1 "
            + "WHERE c.id = :id AND c.purpose = :purpose AND c.attemptsLeft > 0 AND c.expiresAt > :now")
    int useAttempt(@Param("id") String id, @Param("purpose") String purpose, @Param("now") long now);

    /** Returns 1 for exactly one caller, so a correct code works only once. */
    @Transactional
    @Modifying(clearAutomatically = true)
    @Query("DELETE FROM EmailCode c WHERE c.id = :id")
    int claim(@Param("id") String id);

    @Transactional
    @Modifying(clearAutomatically = true)
    @Query("DELETE FROM EmailCode c WHERE c.email = :email AND c.purpose = :purpose")
    void deleteAllFor(@Param("email") String email, @Param("purpose") String purpose);

    @Transactional
    @Modifying
    @Query("DELETE FROM EmailCode c WHERE c.expiresAt < :now")
    void deleteExpired(@Param("now") long now);
}
