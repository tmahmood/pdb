package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.di.participantdb.models.Role;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;
import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.User;
import org.springframework.transaction.annotation.Transactional;


public interface UserRepository extends CrudRepository<User, Long>, QuerydslPredicateExecutor<User> {
    @Transactional(readOnly=true)
    Iterable<User> findAll(Predicate predicate);

    User findByUserName(String name);
    Iterable<User> findByRolesEquals(Role role);
}
