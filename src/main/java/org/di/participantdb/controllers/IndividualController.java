package org.di.participantdb.controllers;


import org.di.participantdb.assembler.IndividualPageResourceBuilder;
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
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.security.Principal;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.linkTo;
import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.methodOn;

@Controller
@RestResource
@RequestMapping(path = "/api/individuals")
public class IndividualController {

    private IndividualRepository individualRepository;
    private PageResourceBuilder<Individual> individualPageResourceBuilder = new IndividualPageResourceBuilder();
    private RepresentationModelAssembler<Individual, EntityModel<Individual>> individualResourceAssembler;

    @Autowired
    public IndividualController(
            IndividualRepository individualRepository,
            RepresentationModelAssembler<Individual, EntityModel<Individual>> individualResourceAssembler) {
        this.individualRepository = individualRepository;
        this.individualResourceAssembler = individualResourceAssembler;
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "")
    public ResponseEntity<?> getAllForUser(Principal user, Pageable page) {
        final Page<Individual> byRegion = individualRepository.findByRegion(page, UserAccessService.getRegionFromUser(user));
        System.out.println(byRegion);
        PagedModel<EntityModel<Individual>> resources = individualPageResourceBuilder.getPagedResourcesFromPage(
                byRegion,
                individualResourceAssembler
        );
        resources.add(linkTo(methodOn(IndividualController.class).getAllForUser(user, page)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

}
