package org.di.participantdb.controllers;

import com.querydsl.core.types.dsl.BooleanExpression;
import lombok.Data;
import org.di.participantdb.assembler.EventResourceAssembler;
import org.di.participantdb.models.QEvent;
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
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.di.participantdb.models.Event;
import org.di.participantdb.repositories.EventRepository;

import java.security.Principal;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.linkTo;
import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.methodOn;


@Data
class EventNameChange {
    public String eventName;
}

@ResponseStatus(value = HttpStatus.UNPROCESSABLE_ENTITY)
class InvalidResources extends RuntimeException {
}

@CrossOrigin
@Controller    // This means that this class is a Controller
@RestResource
@RequestMapping(path = "/api/events")
public class EventController {
    private EventRepository eventRepository;
    private EventResourceAssembler eventResourceAssembler;
    private PageResourceBuilder<Event> eventPageResourceBuilder = new PageResourceBuilder<>();

    @Autowired
    public EventController(EventResourceAssembler eventResourceAssembler, EventRepository eventRepository) {
        this.eventResourceAssembler = eventResourceAssembler;
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    @RequestMapping(value = "/forRegion")
    public @ResponseBody
    ResponseEntity<PagedModel<EntityModel<Event>>> forRegion(Principal user, Pageable page) {
        final String regionFromAuthority = UserAccessService.getRegionFromAuthority(UserAccessService.getAuthorities(user));
        final Page<Event> byRegion = eventRepository.findByRegion(page, regionFromAuthority);
        PagedModel<EntityModel<Event>> resources = eventPageResourceBuilder.getPagedResourcesFromPage(byRegion, eventResourceAssembler);
        resources.add(linkTo(methodOn(EventController.class).forRegion(user, page)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

}
