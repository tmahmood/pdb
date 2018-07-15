package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import java.util.List;
import org.di.participantdb.models.Citycorporation;

public interface CitycorporationRepository extends CrudRepository<Citycorporation, Long> {
    List<Citycorporation> findAll();
    Citycorporation findByNameAndDivisionId(String name, long divisionId);
}
