package com.example.placement.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.placement.model.Student;

public interface StudentRepository extends JpaRepository<Student, Long> {

    /** Makes other changes to this student wait until the current transaction ends. Call before loading the student. */
    @Query(value = "SELECT s.id FROM students s WHERE s.id = :id FOR UPDATE", nativeQuery = true)
    Long lockById(@Param("id") Long id);

    @Query(value = "SELECT s.id FROM students s JOIN users u ON u.id = s.user_id WHERE u.email = :email FOR UPDATE", nativeQuery = true)
    Long lockByUserEmail(@Param("email") String email);
    @Query("SELECT s FROM Student s LEFT JOIN FETCH s.skills WHERE LOWER(s.user.email) = LOWER(:email)")
    Optional<Student> findByUserEmail(@Param("email") String email);

    /** Everybody with their skills in one query. */
    @Query("SELECT DISTINCT s FROM Student s LEFT JOIN FETCH s.user LEFT JOIN FETCH s.skills")
    List<Student> findAllWithSkills();

    @Query("SELECT s FROM Student s WHERE s.user.id = :userId")
    Optional<Student> findByUserId(@Param("userId") Long userId);
}
