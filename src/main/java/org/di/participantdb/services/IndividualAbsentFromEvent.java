package org.di.participantdb.services;

import org.di.participantdb.models.Event;
import org.di.participantdb.models.Individual;
import org.di.participantdb.repositories.EventRepository;
import org.di.participantdb.repositories.IndividualRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.security.Principal;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class IndividualAbsentFromEvent {

    private final IndividualRepository individualRepository;
    private final EventRepository eventRepository;

    @Autowired
    public IndividualAbsentFromEvent(IndividualRepository individualRepository, EventRepository eventRepository) {
        this.individualRepository = individualRepository;
        this.eventRepository = eventRepository;
    }

    public Page<Individual> getAbsentIndividualByRegion(Principal user, Pageable pageable, Long eventId) {
        // get all participants in the event
        final Event event = eventRepository.findById(eventId).orElseThrow();
        Set<Individual> individuals = event.getIndividuals();
        if (individuals.size() == 0) {
            return individualRepository.findByRegion(pageable, UserAccessService.getRegionFromUser(user));
        } else {
            // now get all individuals not in event
            return individualRepository.findByRegionAndIdNotIn(pageable, UserAccessService.getRegionFromUser(user),
                    individuals.stream().map(Individual::getId).collect(Collectors.toSet()));
        }
    }
}
