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

import java.util.List;
import java.util.Set;
import java.util.stream.Stream;

public interface ParticipantNonPagedRepository extends CrudRepository<Participant, Long>, QueryDslPredicateExecutor<Participant> {
    @RestResource(path="forMonth", rel="forMonth")
    @Query("SELECT p FROM Participant p where to_char(date_trunc('month', event.eventDate), 'YYYY-MM') = :month and (p.userName = ?#{principal.username} or " +
            "1=?#{hasAuthority('ROLE_DIRECTOR') ? 1 : 0} or " +
            "1=?#{hasAuthority('ROLE_ADMIN') ? 1 : 0})")
    public Stream<Participant> findUserByMonth(@Param("month") String month);

    public Stream<Participant> findByApprovalStatus(int approvalStatus);

    @Query("select p from Participant p where p.approvalStatus < 3 and (p.userName = ?#{principal.username} or 1=?#{hasAuthority('ROLE_ADMIN') ? 1 : 0})")
    public Stream<Participant> findPendingOrRejectedOrRevisedForCurrentRole();

    @Query("select p from Participant p where p.roleName in (?1) and 'ROLE_APPROVAL_STAGE_' || p.approvalStatus in (?1)")
    public Stream<Participant> findForCurrentUserRole(Set<String> strings);
}
