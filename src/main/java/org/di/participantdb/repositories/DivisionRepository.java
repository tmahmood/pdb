package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Division;
import java.util.List;

public interface DivisionRepository extends CrudRepository<Division, Long> {
    List<Division> findAll();
    Division findByName(String name);
}
