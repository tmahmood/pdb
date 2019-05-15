package org.di.participantdb.repositories;

import org.di.participantdb.models.ParticipantCategory;
import org.springframework.data.repository.CrudRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ParticipantCategoryRepository extends CrudRepository<ParticipantCategory, Long> {

    List<ParticipantCategory> findByPhoneStartingWith(String phone);

    List<ParticipantCategory> findByPhone(String phone);

    List<ParticipantCategory> findByMasterTrainer(boolean yes);
}
