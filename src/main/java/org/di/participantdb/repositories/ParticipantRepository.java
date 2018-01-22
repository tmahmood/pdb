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

    Participant findById(Long id);

    List<Participant> findAllByUserName(String userName);

    @Query("select p from Participant p where p.userName = ?#{principal.username} or 1=?#{hasAuthority('ROLE_DIRECTOR') ? 1 : 0}")
    List<Participant> findAll();

    List<Participant> findByRoleNameIn(Set<String> roles);


    @Query("select p from Participant p where p.approvalStatus < 3 and (p.userName = ?#{principal.username} or 1=?#{hasAuthority('ROLE_ADMIN') ? 1 : 0})")
    List<Participant> findPendingOrRejectedForCurrentRole();

    @Query("select p from Participant p where p.roleName in (?1) and 'ROLE_APPROVAL_STAGE_' || p.approvalStatus in (?1)")
    List<Participant> findForCurrentRole(Set<String> roles);

    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
