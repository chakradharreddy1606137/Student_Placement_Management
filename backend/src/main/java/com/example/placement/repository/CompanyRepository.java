package com.example.placement.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.placement.model.Company;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    /** Makes other changes to this company wait until the current transaction ends. */
    @org.springframework.data.jpa.repository.Query(value = "SELECT c.id FROM companies c JOIN users u ON u.id = c.user_id WHERE u.email = :email FOR UPDATE", nativeQuery = true)
    Long lockByUserEmail(@org.springframework.data.repository.query.Param("email") String email);

    @org.springframework.data.jpa.repository.Query("SELECT c FROM Company c WHERE LOWER(c.user.email) = LOWER(:email)")
    Optional<Company> findByUserEmail(@org.springframework.data.repository.query.Param("email") String email);

    @org.springframework.data.jpa.repository.Query("SELECT c FROM Company c WHERE c.user.id = :userId")
    Optional<Company> findByUserId(@org.springframework.data.repository.query.Param("userId") Long userId);
}
