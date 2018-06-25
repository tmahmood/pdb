package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.springframework.data.querydsl.QueryDslPredicateExecutor;
import org.springframework.data.repository.CrudRepository;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;


import org.di.participantdb.models.Approval;
import org.di.participantdb.models.Participant;

public interface ApprovalRepository extends CrudRepository<Approval, Long>, QueryDslPredicateExecutor<Approval> {

    List<Approval> findAll(Predicate predicate);
    List<Approval> findByParticipant(Predicate predicate, Participant participant);

    @Modifying
    @Transactional
    @Query("delete from Approval u where u.participant=?1")
    void deletePreviousRejectedFields(Predicate predicate, Participant participant);
}
