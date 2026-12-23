package com.example.placement.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

import com.example.placement.model.Skill;

public interface SkillRepository extends JpaRepository<Skill, Long> {

    /** The skills with these ids. Refuses unknown ids, which would otherwise be dropped silently. */
    default Set<Skill> require(Collection<Long> ids) {
        Set<Long> wanted = new HashSet<>(ids);
        if (wanted.contains(null)) {
            throw new IllegalArgumentException("Unknown skill");
        }
        Set<Skill> found = new HashSet<>(findAllById(wanted));
        if (found.size() != wanted.size()) {
            throw new IllegalArgumentException("Unknown skill");
        }
        return found;
    }
}
