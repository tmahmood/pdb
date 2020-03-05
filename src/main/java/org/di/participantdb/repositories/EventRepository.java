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

import java.time.LocalDate;


@PreAuthorize("hasAuthority('ROLE_USER')")
public interface EventRepository extends PagingAndSortingRepository<Event, Long>, QuerydslPredicateExecutor<Event> {

    @Override
    Page<Event> findAll(@Nullable Pageable page);

    Page<Event> findByRegion(Pageable page, String region);

    Page<Event> findByRegionAndEventDateIsGreaterThanEqualAndEventDateLessThanOrderByIdDesc(Pageable page, String region, LocalDate startDate, LocalDate endDate);

    @Query("select e from Event e join Participant pt on pt.event = e where pt.phone = :phone")
    Iterable<EventDetailsProjection> eventsWithParticipantPhone(@Param("phone") String phone);

    Page<Event> findByEventDateIsGreaterThanEqualAndDistrictLessThanOrderByIdDesc(Pageable page, LocalDate starDate, LocalDate endDate);
}
