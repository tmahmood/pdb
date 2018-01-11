package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Team;

public interface TeamRepository extends CrudRepository<Team, Long> {
}
