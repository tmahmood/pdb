package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Event;
import java.util.Date;
import java.util.List;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.data.jpa.repository.*;

public interface EventRepository extends CrudRepository<Event, Long> {

    Event findByEventNameAndEventDate(String eventName, Date eventDate);

    @RestResource(path="forMonth", rel="forMonth")
    @Query("SELECT p, to_char(date_trunc('month', eventDate), 'Mon') AS eventMonth FROM Event e where to_char(date_trunc('month', eventDate), 'Mon') = ?1")
    List<Event> findByMonth(@Param("month") String month);
}
