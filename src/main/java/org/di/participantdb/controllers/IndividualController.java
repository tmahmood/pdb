package org.di.participantdb.controllers;


import com.querydsl.core.types.Predicate;
import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.assembler.IndividualPageResourceBuilder;
import org.di.participantdb.models.Individual;
import org.di.participantdb.models.QIndividual;
import org.di.participantdb.repositories.IndividualRepository;
import org.di.participantdb.services.PageResourceBuilder;

import org.di.participantdb.services.UserAccessService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.querydsl.binding.QuerydslPredicate;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.PagedModel;
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.linkTo;
import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.methodOn;

@RestController
@RestResource
@RequestMapping(path = "/api/individuals")
public class IndividualController {

    private final IndividualRepository individualRepository;
    private final PageResourceBuilder<Individual> individualPageResourceBuilder = new IndividualPageResourceBuilder();
    private final RepresentationModelAssembler<Individual, EntityModel<Individual>> individualResourceAssembler;

    @Autowired
    public IndividualController(
            IndividualRepository individualRepository,
            RepresentationModelAssembler<Individual, EntityModel<Individual>> individualResourceAssembler) {
        this.individualRepository = individualRepository;
        this.individualResourceAssembler = individualResourceAssembler;
    }

    @Transactional(readOnly = true)
    PagedModel<EntityModel<Individual>> findIndividualByUser(Principal user, Pageable pageable, Predicate predicate) {
        QIndividual individual = QIndividual.individual;
        BooleanExpression individualByRegion = individual.region.eq(UserAccessService.getRegionFromUser(user)).and(predicate);
        final Page<Individual> byRegion = individualRepository.findAll(individualByRegion, pageable);
        return individualPageResourceBuilder.getPagedResourcesFromPage(
                byRegion,
                individualResourceAssembler
        );
    }

    @GetMapping(path = "")
    public ResponseEntity<?> getForUser(Principal user, Pageable pageable, @QuerydslPredicate(root = Individual.class) Predicate predicate) {
        PagedModel<EntityModel<Individual>> resources = findIndividualByUser(user, pageable, predicate);
        resources.add(linkTo(methodOn(IndividualController.class).getForUser(user, pageable, predicate)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @GetMapping(path = "/all")
    public ResponseEntity<?> getAllForUser(Pageable pageable, Principal user, @QuerydslPredicate(root = Individual.class) Predicate predicate) {
        PagedModel<EntityModel<Individual>> resources = findIndividualByUser(user, pageable, predicate);
        resources.add(linkTo(methodOn(IndividualController.class).getAllForUser(pageable, user, predicate)).withSelfRel());
        return ResponseEntity.ok(resources);
    }
}
