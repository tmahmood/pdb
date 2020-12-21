package org.di.participantdb.services;

import org.di.participantdb.assembler.IndividualPageResourceBuilder;
import org.di.participantdb.assembler.IndividualResourceAssembler;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.Individual;
import org.di.participantdb.repositories.EventRepository;
import org.di.participantdb.repositories.IndividualRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.PagedModel;
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.stereotype.Service;

import java.security.Principal;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;


@Service
public class EventIndividualManage {

    private final IndividualRepository individualRepository;
    private final EventRepository eventRepository;
    private final RepresentationModelAssembler<Individual, EntityModel<Individual>> individualResourceAssembler;
    private final PageResourceBuilder<Individual> individualPageResourceBuilder = new IndividualPageResourceBuilder();


    @Autowired
    public EventIndividualManage(IndividualRepository individualRepository, EventRepository eventRepository, IndividualResourceAssembler individualResourceAssembler) {
        this.individualRepository = individualRepository;
        this.eventRepository = eventRepository;
        this.individualResourceAssembler = individualResourceAssembler;
    }

    public Page<Individual> getAbsentIndividualByRegion(Principal user, Pageable pageable, Long eventId) {
        // get all participants in the event
        final Event event = eventRepository.findById(eventId).orElseThrow();
        Set<Individual> individuals = event.getIndividuals();
        if (individuals.size() == 0) {
            return individualRepository.findByRegion(pageable, UserAccessService.getRegionFromUser(user));
        } else {
            // now get all individuals not in event
            return individualRepository.findByRegionAndIdNotIn(
                    pageable, UserAccessService.getRegionFromUser(user),
                    individuals.stream().map(Individual::getId).collect(Collectors.toSet())
            );
        }
    }

    private class EventIndividualAssoc {
        final private Set<Individual> individualIds;
        final private Event event;
        private final Set<Individual> individualsExisting;

        public EventIndividualAssoc(List<Long> individualIds, Long eventId) {
            this.individualIds = individualIds.stream()
                    .map(aLong -> individualRepository.findById(aLong).orElseThrow())
                    .collect(Collectors.toSet());
            event = eventRepository.findById(eventId).orElseThrow();
            individualsExisting = event.getIndividuals();
        }

        public Event remove() {
            individualsExisting.removeAll(individualIds);
            return done();
        }

        public Event addAll() {
            individualsExisting.addAll(individualIds);
            return done();
        }

        private Event done() {
            event.setIndividuals(individualsExisting);
            return eventRepository.save(event);
        }
    }

    public Event assignToEvent(List<Long> newIndividualIds, Long eventId) {
        EventIndividualAssoc eventIndividualAssoc = new EventIndividualAssoc(newIndividualIds, eventId);
        return eventIndividualAssoc.addAll();
    }

    public Event removeFromEvent(List<Long> newIndividualIds, Long eventId) {
        EventIndividualAssoc eventIndividualAssoc = new EventIndividualAssoc(newIndividualIds, eventId);
        return eventIndividualAssoc.remove();
    }

    public PagedModel<EntityModel<Individual>> presentIndividuals(Principal user, Pageable pageable, Long eventId) {
        final Event event = eventRepository.findById(eventId).orElseThrow();
        Set<Individual> individuals = event.getIndividuals();
        return individualPageResourceBuilder.getPagedResourcesFromPage(
                individualRepository.findByRegionAndIdIn(
                        pageable, UserAccessService.getRegionFromUser(user),
                        individuals.stream().map(Individual::getId).collect(Collectors.toSet())
                ),
                individualResourceAssembler
        );
    }

    public PagedModel<EntityModel<Individual>> absentIndividuals(Principal user, Pageable pageable, Long eventId) {
        Page<Individual> byRegion = getAbsentIndividualByRegion(user, pageable, eventId);
        return individualPageResourceBuilder.getPagedResourcesFromPage(
                byRegion,
                individualResourceAssembler
        );
    }
}
