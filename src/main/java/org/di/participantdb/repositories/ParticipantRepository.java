package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.Repository;


import java.util.List;
import java.util.Set;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.Event;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;


@PreAuthorize("hasAuthority('ROLE_USER')")
public interface ParticipantRepository extends CrudRepository<Participant, Long> {

    List<Participant> findAllByUserName(String userName);

    @Query("select p from Participant p where p.userName = ?#{principal.username} or 1=?#{hasAuthority('ROLE_DIRECTOR') ? 1 : 0}")
    List<Participant> findAll();

    List<Participant> findByRoleNameIn(Set<String> roles);

    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_DIRECTOR')")
    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
