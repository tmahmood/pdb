package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.Participant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.querydsl.QueryDslPredicateExecutor;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.PagingAndSortingRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Stream;

public interface ParticipantNonPagedRepository extends CrudRepository<Participant, Long>, QueryDslPredicateExecutor<Participant> {

    Participant findById(Long id);


    @Transactional(readOnly=true)
    @PreAuthorize("hasAuthority('ROLE_USER')")
    Page<Participant> findAll(Predicate predicate);


    @Transactional(readOnly=true)
    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
