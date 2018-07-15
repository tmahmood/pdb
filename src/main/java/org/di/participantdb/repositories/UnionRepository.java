package org.di.participantdb.repositories;

import org.springframework.cache.annotation.CacheConfig;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Union;
import org.springframework.stereotype.Component;

import java.util.List;

public interface UnionRepository extends CrudRepository<Union, Long> {

    List<Union> findAll();
}
