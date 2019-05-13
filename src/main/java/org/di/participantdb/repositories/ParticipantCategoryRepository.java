package org.di.participantdb.repositories;

import org.di.participantdb.models.ParticipantCategory;
import org.springframework.data.repository.CrudRepository;

public interface ParticipantCategoryRepository extends CrudRepository<ParticipantCategory, Long> {
}
