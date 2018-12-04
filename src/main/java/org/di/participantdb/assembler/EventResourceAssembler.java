package org.di.participantdb.assembler;

import org.di.participantdb.controllers.EventController;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.Participant;
import org.di.participantdb.repositories.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.*;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

import static org.springframework.hateoas.mvc.ControllerLinkBuilder.linkTo;

@Component
public class EventResourceAssembler implements ResourceAssembler<Event, Resource<Event>> {


    private final EntityLinks entityLinks;
    private ArrayList<Link> links = new ArrayList<>();

    @Autowired
    public EventResourceAssembler(EntityLinks entityLinks) {
        this.entityLinks = entityLinks;
    }

    public void addLink(Link link) {
        links.add(link);
    }

    @Override
    public Resource<Event> toResource(Event entity) {
        if (entity == null) {
            Event ev = new Event();
            return new Resource<>(ev);
        }
        Resource<Event> eventResource = new Resource<>(entity, links);
        eventResource.add(entityLinks.linkFor(Event.class).slash(entity.getId()).slash("participants").withRel("participants"));
        eventResource.add(entityLinks.linkToSingleResource(Event.class, entity.getId()));
        eventResource.add(entityLinks.linkToSingleResource(Event.class, entity.getId()).withSelfRel());
        return eventResource;
    }
}
