package org.di.participantdb.controllers;


import org.di.participantdb.assembler.IndividualPageResourceBuilder;
import org.di.participantdb.models.Individual;
import org.di.participantdb.repositories.EventRepository;
import org.di.participantdb.repositories.IndividualRepository;
import org.di.participantdb.services.IndividualAbsentFromEvent;
import org.di.participantdb.services.PageResourceBuilder;
import org.di.participantdb.services.UserAccessService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.PagedModel;
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Set;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.linkTo;
import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.methodOn;

@RestController
@RestResource
@RequestMapping(path = "/api/individuals")
public class IndividualController {

    private final IndividualRepository individualRepository;
    private final PageResourceBuilder<Individual> individualPageResourceBuilder = new IndividualPageResourceBuilder();
    private final RepresentationModelAssembler<Individual, EntityModel<Individual>> individualResourceAssembler;
    private final IndividualAbsentFromEvent individualAbsentFromEvent;

    @Autowired
    public IndividualController(
            IndividualRepository individualRepository,
            RepresentationModelAssembler<Individual, EntityModel<Individual>> individualResourceAssembler, EventRepository eventRepository, IndividualAbsentFromEvent individualAbsentFromEvent) {
        this.individualRepository = individualRepository;
        this.individualResourceAssembler = individualResourceAssembler;
        this.individualAbsentFromEvent = individualAbsentFromEvent;
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "")
    public ResponseEntity<?> getForUser(Principal user, Pageable pageable) {
        final Page<Individual> byRegion = individualRepository.findByRegion(pageable, UserAccessService.getRegionFromUser(user));
        PagedModel<EntityModel<Individual>> resources = individualPageResourceBuilder.getPagedResourcesFromPage(
                byRegion,
                individualResourceAssembler
        );
        resources.add(linkTo(methodOn(IndividualController.class).getForUser(user, pageable)).withSelfRel());
        return ResponseEntity.ok(resources);
    }


    @Transactional(readOnly = true)
    @GetMapping(path = "/notInEvent/{eventId}")
    public ResponseEntity<?> getForUserNotInEvent(Principal user, Pageable pageable, @PathVariable Long eventId) {
        Page<Individual> byRegion = individualAbsentFromEvent.getAbsentIndividualByRegion(user, pageable, eventId);
        PagedModel<EntityModel<Individual>> resources = individualPageResourceBuilder.getPagedResourcesFromPage(
                byRegion,
                individualResourceAssembler
        );
        resources.add(linkTo(methodOn(IndividualController.class).getForUserNotInEvent(user, pageable, eventId)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "/all")
    public ResponseEntity<?> getAllForUser(Pageable pageable, Principal user) {
        final Page<Individual> byRegion = individualRepository.findByRegion(pageable, UserAccessService.getRegionFromUser(user));
        PagedModel<EntityModel<Individual>> resources = individualPageResourceBuilder.getPagedResourcesFromPage(
                byRegion,
                individualResourceAssembler
        );
        resources.add(linkTo(methodOn(IndividualController.class).getAllForUser(pageable, user)).withSelfRel());
        return ResponseEntity.ok(resources);
    }
}
