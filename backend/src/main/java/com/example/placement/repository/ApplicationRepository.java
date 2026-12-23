package com.example.placement.repository;

import com.example.placement.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    @Query(value = "SELECT a.id FROM applications a WHERE a.id = :id FOR UPDATE", nativeQuery = true)
    Long lockById(@Param("id") Long id);

    boolean existsByStudentIdAndJobId(Long studentId, Long jobId);

    @Query("SELECT a FROM Application a WHERE a.student.id = :studentId")
    List<Application> findByStudentId(@Param("studentId") Long studentId);

    @Query("SELECT a FROM Application a WHERE a.job.id = :jobId")
    List<Application> findByJobId(@Param("jobId") Long jobId);

    @Transactional
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("DELETE FROM Application a WHERE a.student.id = :studentId")
    void deleteByStudentId(@Param("studentId") Long studentId);

    @Transactional
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("DELETE FROM Application a WHERE a.job.id = :jobId")
    void deleteByJobId(@Param("jobId") Long jobId);

    @Query("""
        SELECT a
        FROM Application a
        WHERE a.job.company.user.email = :email
    """)
    List<Application> findByCompanyUserEmail(@Param("email") String email);

    @Query("""
        SELECT a
        FROM Application a
        WHERE a.student.user.email = :email
    """)
    List<Application> findByStudentUserEmail(@Param("email") String email);
}
