package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.Participant;
import org.springframework.data.querydsl.QueryDslPredicateExecutor;
import org.springframework.data.repository.CrudRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;

public interface ParticipantNonPagedRepository extends CrudRepository<Participant, Long>, QueryDslPredicateExecutor<Participant> {

    Participant findById(Long id);


    @Transactional(readOnly=true)
    @PreAuthorize("hasAuthority('ROLE_USER')")
    Iterable<Participant> findAll(Predicate predicate);


    @Transactional(readOnly=true)
    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
