package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.SkipCondition;

import java.util.List;

public interface SkipConditionRepository extends CrudRepository<SkipCondition, Long> {
    List<SkipCondition> findByForRoleAndSkipLevel(String forRole, int skipLevel);
}
