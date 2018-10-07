package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Role;

public interface RoleRepository extends CrudRepository<Role, Long> {
    Role findByRoleName(String roleName);
}
