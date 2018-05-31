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


@PreAuthorize("hasAuthority('ROLE_USER')")
public interface ParticipantRepository extends PagingAndSortingRepository<Participant, Long>, QueryDslPredicateExecutor<Participant> {

    @RestResource(path="forMonth", rel="forMonth")
    @Query("SELECT p FROM Participant p where to_char(date_trunc('month', event.eventDate), 'YYYY-MM') = :month and (p.userName = ?#{principal.username} or " + 
         "1=?#{hasAuthority('ROLE_DIRECTOR') ? 1 : 0} or " + 
         "1=?#{hasAuthority('ROLE_ADMIN') ? 1 : 0})")
    Page<Participant> findForUserByMonth(Pageable page, @Param("month") String month);

    Participant findById(Long id);

    Page<Participant> findAllByUserName(String userName, Pageable page);

    @RestResource(path="forCurrentUser", rel="forCurrentUser")
    @Query("select p from Participant p where p.userName = ?#{principal.username} or 1=?#{hasAuthority('ROLE_DIRECTOR') ? 1 : 0}")
    Page<Participant> findAllForUser(Pageable page);

    // TODO: Find how to make this thing work!
    // @RestResource(path="forTeam", rel="forforTeam")
    // @Query("SELECT p FROM Participant p where p.roleName in (?#{principal.authorities})")
    // Page<Participant> findByUserRoles(Pageable page);

    Page<Participant> findByRoleNameIn(Set<String> roles, Pageable page);

    @Query("select p from Participant p where p.roleName in (?1) and 'ROLE_APPROVAL_STAGE_' || p.approvalStatus in (?1)")
    Page<Participant> findForCurrentRole(Set<String> roles, Pageable page);


    @Query("select p from Participant p where p.roleName in (?1) and 'ROLE_APPROVAL_STAGE_' || p.approvalStatus in (?1)")
    List<Participant> findAllForCurrentRole(Set<String> roles);

    @Query("select p from Participant p where p.approvalStatus < 3 and (p.userName = ?#{principal.username} or 1=?#{hasAuthority('ROLE_ADMIN') ? 1 : 0})")
    Page<Participant> findPendingOrRejectedOrRevisedForCurrentRole(Pageable page);

    Page<Participant> findByApprovalStatus(int approvalStatus, Pageable page);

    Participant findByPhoneContainingAndEvent(String phone, Event event);
}
