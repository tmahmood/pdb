package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.Repository;


import java.util.List;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.Event;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;


public interface ParticipantRepository extends CrudRepository<Participant, Long> {

    List<Participant> findAllByUserName(String userName);

    //@PreAuthorize("hasAnyAuthority(ROLE_ADMIN, ROLE_MANAGER, ROLE_DIRECTOR)")
    @Query("select p from Participant p where p.userName = ?#{principal.username} or 1=?#{hasAuthority('ROLE_ADMIN') ? 1 : 0} or 1=?#{hasAuthority('ROLE_DIRECTOR') ? 1 : 0}  ")
    List<Participant> findAll();

    @PreAuthorize("hasAnyAuthority(ROLE_ADMIN, ROLE_MANAGER, ROLE_DIRECTOR)")
    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
