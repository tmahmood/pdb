package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.Participant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;
import org.springframework.data.repository.PagingAndSortingRepository;
import org.springframework.lang.Nullable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;


@PreAuthorize("hasAuthority('ROLE_USER')")
public interface ParticipantRepository extends PagingAndSortingRepository<Participant, Long>, QuerydslPredicateExecutor<Participant> {


    @Transactional(readOnly = true)
    Page<Participant> findAll(@Nullable Predicate predicate, Pageable page);

    @Transactional(readOnly=true)
    Page<Participant> findByOrderByIdAsc(Predicate predicate, Pageable page);

    @Transactional(readOnly=true)
    Participant findByPhoneContainingAndEvent(String phone, Event event);

    Iterable<Participant> findByEvent(Event event);
}
