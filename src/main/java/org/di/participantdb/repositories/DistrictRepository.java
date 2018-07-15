package org.di.participantdb.repositories;

import java.util.List;

import org.springframework.data.repository.CrudRepository;

import org.di.participantdb.models.District;

public interface DistrictRepository extends CrudRepository<District, Long> {
}
