package org.di.participantdb.repositories;

import com.querydsl.core.types.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;


import org.di.participantdb.models.Individual;
import org.springframework.data.repository.PagingAndSortingRepository;

import java.util.Set;

public interface IndividualRepository extends
        PagingAndSortingRepository<Individual, Long>, QuerydslPredicateExecutor<Individual> {

    Page<Individual> findByRegion(Pageable pageable, Predicate predicate);

    Individual findByNameAndPhone(String name, String phone);
    Page<Individual> findByRegionAndIdNotIn(Pageable page, String region, Set<Long> ids);

    Page<Individual> findByRegionAndIdIn(Pageable pageable, String regionFromUser, Set<Long> collect);
}
