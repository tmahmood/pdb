package org.di.participantdb.repositories;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import org.di.participantdb.models.Event;
import org.di.participantdb.models.Participant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.querydsl.QueryDslPredicateExecutor;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.PagingAndSortingRepository;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.annotation.Secured;


@PreAuthorize("hasAuthority('ROLE_USER')")
public interface ParticipantRepository extends PagingAndSortingRepository<Participant, Long>, QueryDslPredicateExecutor<Participant> {

    Participant findById(Long id);


    @Transactional(readOnly=true)
    @PreAuthorize("hasAuthority('ROLE_MANAGER') " +
        "|| hasAuthority('ROLE_ADMIN')" +
        "|| hasAuthority('ROLE_DIRECTOR')")
    Page<Participant> findAll(Pageable page);


    @Transactional(readOnly=true)
    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
