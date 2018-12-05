package org.di.participantdb.assembler;

import org.di.participantdb.models.Participant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.EntityLinks;
import org.springframework.hateoas.Link;
import org.springframework.hateoas.Resource;
import org.springframework.hateoas.ResourceAssembler;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
public class ParticipantResourceAssembler implements ResourceAssembler<Participant, Resource<Participant>> {

    private final EntityLinks entityLinks;
    private ArrayList<Link> links = new ArrayList<>();

    @Autowired
    public ParticipantResourceAssembler(EntityLinks entityLinks) {
        this.entityLinks = entityLinks;
    }

    @Override
    public Resource<Participant> toResource(Participant entity) {
        if (entity == null) {
            Participant ev = new Participant();
            return new Resource<>(ev);
        }
        String[] fields = new String[]{
                "organization", "committee", "thana", "upazila",
                "division", "district", "party", "citycorporation",
                "event", "union", "municipality", "designation", "approval"
        };
        Resource<Participant> resource = new Resource<>(entity, links);
        for (String field :
                fields) {
            resource.add(entityLinks.linkFor(Participant.class).slash(entity.getId()).slash(field).withRel(field));

        }
        resource.add(entityLinks.linkToSingleResource(Participant.class, entity.getId()));
        resource.add(entityLinks.linkToSingleResource(Participant.class, entity.getId()).withSelfRel());
        return resource;
    }
}
