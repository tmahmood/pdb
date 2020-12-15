package org.di.participantdb.controllers;

import lombok.Data;
import org.di.participantdb.assembler.EventResourceAssembler;
import org.di.participantdb.models.Individual;
import org.di.participantdb.repositories.IndividualRepository;
import org.di.participantdb.services.PageResourceBuilder;
import org.di.participantdb.services.UserAccessService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.di.participantdb.models.Event;
import org.di.participantdb.repositories.EventRepository;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.linkTo;
import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.methodOn;


@Data
class EventNameChange {
    public String eventName;
}

@ResponseStatus(value = HttpStatus.UNPROCESSABLE_ENTITY)
class InvalidResources extends RuntimeException {
}

@RestController    // This means that this class is a Controller
@RestResource
@RequestMapping(path = "/api/events")
public class EventController {

    private EventRepository eventRepository;
    private IndividualRepository individualRepository;
    private EventResourceAssembler eventResourceAssembler;
    private PageResourceBuilder<Event> eventPageResourceBuilder = new PageResourceBuilder<>();

    @Autowired
    public EventController(EventResourceAssembler eventResourceAssembler, EventRepository eventRepository, IndividualRepository individualRepository) {
        this.eventResourceAssembler = eventResourceAssembler;
        this.eventRepository = eventRepository;
        this.individualRepository = individualRepository;
    }

    @Transactional(readOnly = true)
    @RequestMapping(value = "/forRegion")
    public @ResponseBody
    ResponseEntity<PagedModel<EntityModel<Event>>> forRegion(Principal user, Pageable page) {
        final String regionFromAuthority = UserAccessService.getRegionFromUser(user);
        final Page<Event> byRegion = regionFromAuthority.equals("") ?
                eventRepository.findAll(Pageable.unpaged()) :
                eventRepository.findByRegion(Pageable.unpaged(), regionFromAuthority);
        PagedModel<EntityModel<Event>> resources = eventPageResourceBuilder.getPagedResourcesFromPage(byRegion, eventResourceAssembler);
        resources.add(linkTo(methodOn(EventController.class).forRegion(user, Pageable.unpaged())).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @Transactional(readOnly = true)
    @RequestMapping(value = "/forRegionByTimePeriod/{year}/{month}")
    public @ResponseBody
    ResponseEntity<PagedModel<EntityModel<Event>>> forRegionByTimePeriod(Principal user, Pageable page, @PathVariable Integer year, @PathVariable Integer month) {
        final String regionFromAuthority = UserAccessService.getRegionFromUser(user);
        final LocalDate startDate = LocalDate.of(year, month, 1);
        int nextMonth = month + 1;
        if (nextMonth > 12) {
            year++;
            nextMonth = 1;
        }
        final LocalDate endDate = LocalDate.of(year, nextMonth, 1);
        final Page<Event> byRegion = regionFromAuthority.equals("") ?
                eventRepository.findByEventDateIsGreaterThanEqualAndEventEndDateLessThanOrderByIdDesc(Pageable.unpaged(), startDate, endDate) :
                eventRepository.findByRegionAndEventDateIsGreaterThanEqualAndEventDateLessThanOrderByIdDesc(Pageable.unpaged(), regionFromAuthority, startDate, endDate);
        PagedModel<EntityModel<Event>> resources = eventPageResourceBuilder.getPagedResourcesFromPage(byRegion, eventResourceAssembler);
        resources.add(linkTo(methodOn(EventController.class).forRegionByTimePeriod(user, Pageable.unpaged(), year, month)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @PostMapping(path="/{eventId}/assignIndividuals")
    public ResponseEntity<?> assignToEvent(Principal user, @RequestBody List<Long> newIndividualIds, @PathVariable Long eventId) {
        Set<Individual> newIndividuals = newIndividualIds.stream().map(aLong -> individualRepository.findById(aLong).orElseThrow()).collect(Collectors.toSet());
        final Event event = eventRepository.findById(eventId).orElseThrow();
        Set<Individual> individualsExisting = event.getIndividuals();
        individualsExisting.addAll(newIndividuals);
        event.setIndividuals(individualsExisting);
        return ResponseEntity.ok(eventRepository.save(event));
    }

    @PostMapping(path="/{eventId}/removeIndividuals")
    public ResponseEntity<?> removeFromEvent(Principal user, @RequestBody List<Long> newIndividualIds, @PathVariable Long eventId) {
        Set<Individual> newIndividuals = newIndividualIds.stream().map(aLong -> individualRepository.findById(aLong).orElseThrow()).collect(Collectors.toSet());
        final Event event = eventRepository.findById(eventId).orElseThrow();
        Set<Individual> individualsExisting = event.getIndividuals();
        individualsExisting.removeAll(newIndividuals);
        event.setIndividuals(individualsExisting);
        return ResponseEntity.ok(eventRepository.save(event));
    }
}
