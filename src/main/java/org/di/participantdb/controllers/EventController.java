package org.di.participantdb.controllers;

import com.querydsl.core.types.Predicate;
import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.assembler.EventResourceAssembler;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.Individual;
import org.di.participantdb.models.Team;
import org.di.participantdb.repositories.EventRepository;
import org.di.participantdb.services.EventIndividualManage;
import org.di.participantdb.services.PageResourceBuilder;
import org.di.participantdb.services.UserAccessService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.projection.ProjectionFactory;
import org.springframework.data.querydsl.binding.QuerydslPredicate;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.LinkRelation;
import org.springframework.hateoas.PagedModel;
import org.springframework.hateoas.RepresentationModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.security.Principal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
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

    private final EventRepository eventRepository;
    private final EventResourceAssembler eventResourceAssembler;
    private final PageResourceBuilder<Event> eventPageResourceBuilder = new PageResourceBuilder<>();
    private final EventIndividualManage eventIndividualManage;

    HttpServletRequest httpServletRequest;

    @Autowired
    public EventController(EventResourceAssembler eventResourceAssembler, EventRepository eventRepository,
                           EventIndividualManage eventIndividualManage, HttpServletRequest httpServletRequest) {
        this.eventResourceAssembler = eventResourceAssembler;
        this.eventRepository = eventRepository;
        this.eventIndividualManage = eventIndividualManage;
        this.httpServletRequest = httpServletRequest;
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
    @RequestMapping(value = "/forRegionOptions")
    public @ResponseBody
    ResponseEntity<List<PagedOptions>> forRegionOptions(Principal user, Pageable page) {
        final String regionFromAuthority = UserAccessService.getRegionFromUser(user);
        final Page<Event> byRegion = regionFromAuthority.equals("") ?
                eventRepository.findAll(Pageable.unpaged()) :
                eventRepository.findByRegion(Pageable.unpaged(), regionFromAuthority);
        List<PagedOptions> resources = byRegion.stream().map(event -> {
            PagedOptions pgp =  new PagedOptions();
            pgp.setName(event.getEventFullName());
            pgp.setId(event.getId());
            pgp.setEventDate(event.getEventDate());
            return pgp;
        }).collect(Collectors.toList());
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

    @PostMapping(path = "/{eventId}/assignIndividuals")
    public ResponseEntity<?> assignToEvent(Principal user, @RequestBody List<Long> newIndividualIds, @PathVariable Long eventId) {
        return ResponseEntity.ok(eventIndividualManage.assignToEvent(newIndividualIds, eventId));
    }

    @PostMapping(path = "/{eventId}/removeIndividuals")
    public ResponseEntity<?> removeFromEvent(Principal user, @RequestBody List<Long> newIndividualIds, @PathVariable Long eventId) {
        return ResponseEntity.ok(eventIndividualManage.removeFromEvent(newIndividualIds, eventId));
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "/{eventId}/present")
    public ResponseEntity<?> getForUserInEvent(Principal user, Pageable pageable, @PathVariable Long eventId, @QuerydslPredicate(root = Individual.class) Predicate predicate) {
        PagedModel<EntityModel<Individual>> resources = eventIndividualManage.presentIndividuals(user, pageable, eventId, predicate);
        resources.add(linkTo(methodOn(EventController.class)
                .getForUserNotInEvent(user, pageable, eventId, predicate)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "/{eventId}/absentee")
    public ResponseEntity<?> getForUserNotInEvent(Principal user, Pageable pageable, @PathVariable Long eventId, @QuerydslPredicate(root = Individual.class) Predicate predicate) {
        PagedModel<EntityModel<Individual>> resources = eventIndividualManage.absentIndividuals(user, pageable, eventId, predicate);
        resources.add(linkTo(methodOn(EventController.class)
                .getForUserNotInEvent(user, pageable, eventId, predicate)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "/{eventId}/absentee/filter-data")
    public ResponseEntity<?> getFilterDataForUserNotInEvent(Principal user, Pageable pageable, @PathVariable Long eventId, @QuerydslPredicate(root = Individual.class) Predicate predicate) {
        PagedModel<EntityModel<Individual>> resources = eventIndividualManage.absentIndividuals(user, Pageable.unpaged(), eventId, predicate);
        resources.add(linkTo(methodOn(EventController.class)
                .getForUserNotInEvent(user, pageable, eventId, predicate)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

}
@Data
@Accessors
class PagedOptions {
    String name;
    Long id;
    LocalDate eventDate;
}
