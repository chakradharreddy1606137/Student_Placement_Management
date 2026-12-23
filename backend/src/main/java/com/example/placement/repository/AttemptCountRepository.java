package com.example.placement.repository;

import com.example.placement.model.AttemptCount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface AttemptCountRepository extends JpaRepository<AttemptCount, String> {

    /** Adds one, or starts again at one when the old period is over. MySQL sets the columns from left to right. */
    @Modifying(clearAutomatically = true)
    @Query(value = "INSERT INTO attempt_counts (id, attempts, ends_at) VALUES (:id, 1, :endsAt) "
            + "ON DUPLICATE KEY UPDATE attempts = IF(ends_at <= :now, 1, attempts + 1), "
            + "ends_at = IF(ends_at <= :now, :endsAt, ends_at)", nativeQuery = true)
    void addOne(@Param("id") String id, @Param("now") long now, @Param("endsAt") long endsAt);

    @Transactional
    @Modifying(clearAutomatically = true)
    @Query("UPDATE AttemptCount a SET a.attempts = a.attempts - 1 WHERE a.id = :id AND a.attempts > 0")
    void takeBackOne(@Param("id") String id);

    @Transactional
    @Modifying(clearAutomatically = true)
    @Query("DELETE FROM AttemptCount a WHERE a.id = :id")
    void clear(@Param("id") String id);

    @Transactional
    @Modifying
    @Query("DELETE FROM AttemptCount a WHERE a.endsAt <= :now")
    void deleteEnded(@Param("now") long now);
}
