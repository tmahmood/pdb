package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Individual;

public interface IndividualRepository extends CrudRepository<Individual, Long> {

    Individual findByNameAndPhone(String name, String phone);
}
