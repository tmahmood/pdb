package org.di.participantdb.assembler;

import org.di.participantdb.models.Individual;
import org.di.participantdb.models.Participant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.Link;
import org.springframework.hateoas.server.EntityLinks;
import org.springframework.hateoas.server.RepresentationModelAssembler;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
public class IndividualResourceAssembler implements RepresentationModelAssembler<Individual, EntityModel<Individual>> {

    private final EntityLinks entityLinks;
    private ArrayList<Link> links = new ArrayList<>();

    @Autowired
    public IndividualResourceAssembler(EntityLinks entityLinks) {
        this.entityLinks = entityLinks;
    }

    @Override
    public EntityModel<Individual> toModel(@Nullable Individual entity) {
        if (entity == null) {
            Individual individual = new Individual();
            return new EntityModel<>(individual);
        }
        String[] fields = new String[]{
                "organization", "committee", "thana", "upazila",
                "division", "district", "party", "citycorporation",
                "event", "union", "municipality", "designation", "approval"
        };
        EntityModel<Individual> resource = new EntityModel<>(entity, links);
        for (String field : fields) {
            resource.add(entityLinks.linkFor(Individual.class).slash(entity.getId()).slash(field).withRel(field));
        }
        resource.add(entityLinks.linkToItemResource(Individual.class, entity.getId()));
        resource.add(entityLinks.linkToItemResource(Individual.class, entity.getId()).withSelfRel());
        return resource;
    }
}
