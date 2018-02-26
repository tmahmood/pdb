package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;
import java.util.List;


import org.di.participantdb.models.Approval;
import org.di.participantdb.models.Participant;

public interface ApprovalRepository extends CrudRepository<Approval, Long> {
    List<Approval> findAll();
}
