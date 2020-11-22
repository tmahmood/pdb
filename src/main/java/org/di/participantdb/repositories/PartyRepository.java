package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Party;

import java.util.List;

public interface PartyRepository extends CrudRepository<Party, Long> {
    Party findByName(String name);
    List<Party> findAll();
}
