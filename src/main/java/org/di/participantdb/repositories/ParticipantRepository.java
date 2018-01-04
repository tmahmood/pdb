package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import java.util.List;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.Event;
import org.springframework.data.repository.query.Param;
import org.springframework.security.access.prepost.PreAuthorize;


@PreAuthorize("hasRole(admin)")
public interface ParticipantRepository extends CrudRepository<Participant, Long> {
    List<Participant> findAll();
    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
