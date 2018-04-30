package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.RequiredCondition;

public interface RequiredConditionRepository extends CrudRepository<RequiredCondition, Long> {
}
