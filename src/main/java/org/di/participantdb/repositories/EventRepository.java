package org.di.participantdb.repositories;

import org.di.participantdb.models.EventDetailsProjection;
import org.di.participantdb.models.Party;
import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Event;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.data.jpa.repository.*;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;


public interface EventRepository extends CrudRepository<Event, Long> {

    Event findByEventNameLowerAndEventDateAndParty(
            String eventNameLower,
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate eventDate,
            Party party
    );

    @RestResource(path="forMonth", rel="forMonth")
    @Query("SELECT e FROM Event e where to_char(date_trunc('month', eventDate), 'YYYY-MM') = :month")
    List<Event> findByMonth(@Param("month") String month);

    @RestResource(path = "forRegion", rel = "forRegion")
    List<Event> findByRegion(@Param("region") String region);

    @RestResource(path="forDateRange", rel="forDateRange")
    List<Event> findByEventDateIsBetween(
            @DateTimeFormat(pattern="yyyy-MM-dd") @Param("startDate") LocalDate startDate,
            @DateTimeFormat(pattern="yyyy-MM-dd") @Param("endDate") LocalDate endDate);

    @PreAuthorize("hasAuthority('ROLE_MANAGEMENT') ")
    @Modifying
    @Transactional
    @Query("delete from Event o where o.id not in (select event.id from Participant)")
    void deleteUnusedEvents();

    @RestResource(path = "eventsByParticipantPhone", rel = "eventsByParticipantPhone")
    @Query("select e from Event e join Participant pt on pt.event = e where pt.phone = :phone")
    List<Event> eventsWithParticipantPhone(String phone);
}
