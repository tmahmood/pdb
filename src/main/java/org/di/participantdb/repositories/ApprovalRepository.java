package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;
import org.springframework.data.repository.CrudRepository;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;


import org.di.participantdb.models.Approval;
import org.di.participantdb.models.Participant;

public interface ApprovalRepository extends CrudRepository<Approval, Long>, QuerydslPredicateExecutor<Approval> {


    @Modifying
    @Transactional
    @Query("delete from Approval u where u.participant=?1")
    void deletePreviousRejectedFields(Participant participant);
}
