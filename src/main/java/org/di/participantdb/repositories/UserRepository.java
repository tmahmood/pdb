package org.di.participantdb.repositories;

import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.User;

public interface UserRepository extends CrudRepository<User, Long> {
    public User findByUserName(String name);
}
