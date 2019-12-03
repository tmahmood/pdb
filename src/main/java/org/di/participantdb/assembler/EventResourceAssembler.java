package org.di.participantdb.assembler;

import org.di.participantdb.models.Event;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.*;
import org.springframework.hateoas.server.EntityLinks;
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
public class EventResourceAssembler implements RepresentationModelAssembler<Event, EntityModel<Event>> {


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
    public EntityModel<Event> toModel(Event entity) {
        if (entity == null) {
            Event ev = new Event();
            return new EntityModel<>(ev);
        }
        EntityModel<Event> eventResource = new EntityModel<>(entity, links);
        eventResource.add(entityLinks.linkFor(Event.class).slash(entity.getId()).slash("participants").withRel("participants"));
        eventResource.add(entityLinks.linkFor(Event.class).slash(entity.getId()).slash("district").withRel("district"));
        eventResource.add(entityLinks.linkFor(Event.class).slash(entity.getId()).slash("party").withRel("party"));
        eventResource.add(entityLinks.linkToItemResource(Event.class, entity.getId()));
        eventResource.add(entityLinks.linkToItemResource(Event.class, entity.getId()).withSelfRel());
        return eventResource;
    }
}
