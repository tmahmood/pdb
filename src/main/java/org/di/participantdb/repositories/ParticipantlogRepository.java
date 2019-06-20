package org.di.participantdb.repositories;

import java.util.List;
import javax.management.Query;

import org.di.participantdb.models.Participant;
import org.di.participantdb.models.Participantlog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.PagingAndSortingRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.security.access.prepost.PreAuthorize;
import javax.transaction.Transactional;

@PreAuthorize("hasAuthority('ROLE_USER')")
public interface ParticipantlogRepository extends PagingAndSortingRepository<Participantlog, Long> {

    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Transactional
    List<Participantlog> findByParticipantDataLike(@Param("search") String participantData, Pageable pageable);

}
