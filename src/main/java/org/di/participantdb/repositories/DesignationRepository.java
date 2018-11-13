package org.di.participantdb.repositories;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Designation;
import org.springframework.data.repository.query.Param;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;

public interface DesignationRepository extends CrudRepository<Designation, Long> {
    Designation findByNameIgnoreCase(@Param("name") String name);

    @PreAuthorize("hasAuthority('ROLE_MANAGEMENT') ")
    @Modifying
    @Transactional
    @Query("delete from Designation o where o.id not in (select designation.id from Participant)")
    void deleteUnusedDesignation();

}
