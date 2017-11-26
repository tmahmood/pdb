package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Designation;

public interface DesignationRepository extends CrudRepository<Designation, Long> {
    Designation findByName(String name);
}
