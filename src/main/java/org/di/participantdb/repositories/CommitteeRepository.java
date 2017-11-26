package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Committee;

public interface CommitteeRepository extends CrudRepository<Committee, Long> {
    Committee findByName(String name);
}
