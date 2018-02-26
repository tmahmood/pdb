package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Organization;
import org.di.participantdb.models.Party;
import java.util.List;

public interface OrganizationRepository extends CrudRepository<Organization, Long> {
    Organization findByNameAndParty(String name, Party party);
    Organization findById(Long id);
    List<Organization> findAll();
}
