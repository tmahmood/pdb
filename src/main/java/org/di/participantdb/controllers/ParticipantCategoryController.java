package org.di.participantdb.controllers;


import com.querydsl.core.Tuple;
import com.querydsl.core.types.Expression;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.impl.JPAQuery;
import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.QParticipant;
import org.di.participantdb.models.QParticipantCategory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.data.rest.webmvc.support.RepositoryEntityLinks;
import org.springframework.hateoas.Resource;
import org.springframework.hateoas.Resources;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.springframework.hateoas.mvc.ControllerLinkBuilder.linkTo;

@Accessors(chain = true)
@Data
class ParticipantAttendance {
    String name;
    String phone;
    String partyName;
    boolean masterTrainer;
    boolean fellow;
    Long attendance;
}

@RestController
public class ParticipantCategoryController {

    @PersistenceContext
    final
    EntityManager em;
    private QParticipantCategory qParticipantCategory = QParticipantCategory.participantCategory;
    private QParticipant qParticipant = QParticipant.participant;
    private RepositoryEntityLinks entityLinks;

    @Autowired
    public ParticipantCategoryController(EntityManager em, RepositoryEntityLinks entityLinks) {
        this.em = em;
        this.entityLinks = entityLinks;
    }

    @RestResource
    @RequestMapping(path = "/api/participantCategories/search/attendance", produces = {MediaType.APPLICATION_JSON_VALUE})
    @ResponseBody
    ResponseEntity<Resources<Resource<ParticipantAttendance>>> findAttendance() {
        JPAQuery<?> query = new JPAQuery<Void>(em);
        JPAQuery<Tuple> tupleJPAQuery = query.from(qParticipantCategory)
                .select(qParticipantCategory.name, qParticipantCategory.masterTrainer, qParticipantCategory.fellow,
                        qParticipantCategory.phone, qParticipant.party.name, qParticipantCategory.count())
                .join(qParticipant).on(
                        qParticipantCategory.phone.eq(qParticipant.phone))
                .groupBy(qParticipantCategory.name, qParticipantCategory.masterTrainer, qParticipantCategory.fellow,
                        qParticipantCategory.phone, qParticipant.party.name);
        List<Tuple> fetch = tupleJPAQuery.fetch();
        return new ResponseEntity<>(_toJson(fetch), HttpStatus.OK);
    }

    private Resources<Resource<ParticipantAttendance>> _toJson(List<Tuple> results) {
        System.out.println(results.size());
        List<ParticipantAttendance> json = new ArrayList<>();
        for (Tuple t : results) {
            ParticipantAttendance pg = new ParticipantAttendance();
            pg
                    .setName(t.get(qParticipantCategory.name))
                    .setPhone(t.get(qParticipantCategory.phone))
                    .setMasterTrainer(Optional.ofNullable(t.get(qParticipantCategory.masterTrainer)).orElse(false))
                    .setFellow(Optional.ofNullable(t.get(qParticipantCategory.fellow)).orElse(false))
                    .setPartyName(t.get(qParticipant.party.name))
                    .setAttendance(t.get(5, Long.class));
            json.add(pg);
        }
        return Resources.wrap(json);
    }
}
