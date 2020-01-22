package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.EventDetailsProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;
import org.springframework.data.repository.PagingAndSortingRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.Nullable;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;


@PreAuthorize("hasAuthority('ROLE_USER')")
public interface EventRepository extends
        PagingAndSortingRepository<Event, Long>, QuerydslPredicateExecutor<Event> {

    Page<Event> findByRegion(Pageable page, String region);

    @Query("select e from Event e join Participant pt on pt.event = e where pt.phone = :phone")
    Iterable<EventDetailsProjection> eventsWithParticipantPhone(@Param("phone") String phone);

}
