package org.di.participantdb.controllers;


import com.querydsl.core.Tuple;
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

import static org.springframework.hateoas.mvc.ControllerLinkBuilder.linkTo;

@Accessors(chain = true)
@Data
class ParticipantAttendance {
    String name;
    String categoryName;
    String phone;
    String partyName;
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
    @RequestMapping(path = "/api/participantCategory/search/attendance", produces = {MediaType.APPLICATION_JSON_VALUE})
    @ResponseBody
    ResponseEntity<Resources<Resource<ParticipantAttendance>>> findAttendance() {
        JPAQuery<?> query = new JPAQuery<Void>(em);
        JPAQuery<Tuple> tupleJPAQuery = query.from(qParticipantCategory)
                .select(qParticipant.name, qParticipantCategory.categoryName, qParticipantCategory.phone,
                        qParticipant.party.name, qParticipantCategory.count())
                .join(qParticipant)
                .on(
                        qParticipant.phone.eq(qParticipantCategory.phone)
                )
                .groupBy(qParticipant.name, qParticipantCategory.categoryName,
                        qParticipantCategory.phone, qParticipant.party.name);
        List<Tuple> fetch = tupleJPAQuery.fetch();
        return new ResponseEntity<>(_toJson(fetch), HttpStatus.OK);
    }

    private Resources<Resource<ParticipantAttendance>> _toJson(List<Tuple> results) {
        List<ParticipantAttendance> json = new ArrayList<>();
        for (Tuple t : results) {
            ParticipantAttendance pg = new ParticipantAttendance();
            pg
                    .setName(t.get(qParticipant.name))
                    .setCategoryName(t.get(qParticipantCategory.categoryName))
                    .setPhone(t.get(qParticipantCategory.phone))
                    .setPartyName(t.get(qParticipant.party.name))
                    .setAttendance(t.get(4, Long.class));
            json.add(pg);
        }
        return Resources.wrap(json);
    }
}
