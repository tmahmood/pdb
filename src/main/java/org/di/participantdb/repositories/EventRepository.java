package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Event;
import java.util.Date;

public interface EventRepository extends CrudRepository<Event, Long> {
    Event findByEventNameAndEventDate(String eventName, Date eventDate);
}
