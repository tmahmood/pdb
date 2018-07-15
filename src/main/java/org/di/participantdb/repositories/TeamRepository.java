package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;
import java.util.List;
import org.di.participantdb.models.Team;

public interface TeamRepository extends CrudRepository<Team, Long> {
    List<Team> findAll();
}
