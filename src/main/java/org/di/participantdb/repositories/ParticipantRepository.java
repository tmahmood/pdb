package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Participant;
import org.di.participantdb.models.Event;

public interface ParticipantRepository extends CrudRepository<Participant, Long> {
    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
