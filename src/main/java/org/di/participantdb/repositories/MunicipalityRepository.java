package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Municipality;

public interface MunicipalityRepository extends CrudRepository<Municipality, Long> {
    public Municipality findByNameAndDivisionId(String name, long divisionId);
}
