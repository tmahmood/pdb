package org.di.participantdb.assembler;

import org.di.participantdb.models.Participant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.server.EntityLinks;
import org.springframework.hateoas.Link;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
public class ParticipantResourceAssembler implements RepresentationModelAssembler<Participant, EntityModel<Participant>> {

    private final EntityLinks entityLinks;
    private ArrayList<Link> links = new ArrayList<>();

    @Autowired
    public ParticipantResourceAssembler(EntityLinks entityLinks) {
        this.entityLinks = entityLinks;
    }

    @Override
    public EntityModel<Participant> toModel(Participant entity) {
        if (entity == null) {
            Participant ev = new Participant();
            return new EntityModel<>(ev);
        }
        String[] fields = new String[]{
                "organization", "committee", "thana", "upazila",
                "division", "district", "party", "citycorporation",
                "event", "union", "municipality", "designation", "approval"
        };
        EntityModel<Participant> resource = new EntityModel<>(entity, links);
        for (String field :
                fields) {
            resource.add(entityLinks.linkFor(Participant.class).slash(entity.getId()).slash(field).withRel(field));

        }
        resource.add(entityLinks.linkToItemResource(Participant.class, entity.getId()));
        resource.add(entityLinks.linkToItemResource(Participant.class, entity.getId()).withSelfRel());
        return resource;
    }
}
