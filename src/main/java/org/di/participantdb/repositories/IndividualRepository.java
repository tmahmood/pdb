package org.di.participantdb.repositories;

import org.di.participantdb.models.Event;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;
import org.springframework.data.repository.CrudRepository;


import org.di.participantdb.models.Individual;
import org.springframework.data.repository.PagingAndSortingRepository;

import java.util.List;
import java.util.Set;

public interface IndividualRepository extends
        PagingAndSortingRepository<Individual, Long>, QuerydslPredicateExecutor<Individual> {

    Page<Individual> findByRegion(Pageable page, String region);

    Individual findByNameAndPhone(String name, String phone);
    Page<Individual> findByRegionAndIdNotIn(Pageable page, String region, Set<Long> ids);
}
