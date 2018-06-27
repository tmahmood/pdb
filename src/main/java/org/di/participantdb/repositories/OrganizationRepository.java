package org.di.participantdb.repositories;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Organization;
import org.di.participantdb.models.Party;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface OrganizationRepository extends CrudRepository<Organization, Long> {
    Organization findByNameAndParty(String name, Party party);
    Organization findById(Long id);
    List<Organization> findAll();

    @Modifying
    @Transactional
    @Query("delete from Organization o where o.id not in (select organization.id from Participant)")
    void deleteUnusedOrganizations();
}
