package org.di.participantdb.services;

import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.dataformat.csv.CsvMapper;
import com.fasterxml.jackson.dataformat.csv.CsvSchema;
import com.querydsl.core.Tuple;
import com.querydsl.jpa.impl.JPAQuery;
import org.di.participantdb.controllers.ParticipantAttendance;
import org.di.participantdb.formats.ParticipantAttendanceMixin;
import org.di.participantdb.models.ParticipantCategory;
import org.di.participantdb.models.QParticipant;
import org.di.participantdb.models.QParticipantCategory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.Resource;
import org.springframework.hateoas.Resources;
import org.springframework.stereotype.Component;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Component
public class ParticipantCategoryService {

    @PersistenceContext
    private final EntityManager em;

    private QParticipantCategory qParticipantCategory = QParticipantCategory.participantCategory;
    private QParticipant qParticipant = QParticipant.participant;

    @Autowired
    public ParticipantCategoryService(EntityManager em) {
        this.em = em;
    }

    public List<Tuple> findAttendance() {
        JPAQuery<?> query = new JPAQuery<Void>(em);
        JPAQuery<Tuple> tupleJPAQuery = query.from(qParticipantCategory)
                .select(qParticipantCategory.name, qParticipantCategory.masterTrainer, qParticipantCategory.fellow,
                        qParticipantCategory.phone, qParticipant.party.name, qParticipantCategory.count())
                .join(qParticipant).on(
                        qParticipantCategory.phone.eq(qParticipant.phone))
                .groupBy(qParticipantCategory.name, qParticipantCategory.masterTrainer, qParticipantCategory.fellow,
                        qParticipantCategory.phone, qParticipant.party.name);
        return tupleJPAQuery.fetch();
    }

    public Resources<Resource<ParticipantAttendance>> toJson(List<Tuple> results) {
        return Resources.wrap(convertTuplesToListOfObjects(results));
    }

    public List<ParticipantAttendance> convertTuplesToListOfObjects(List<Tuple> results) {
        List<ParticipantAttendance> json = new ArrayList<>();
        for (Tuple t : results) {
            ParticipantAttendance pg = new ParticipantAttendance();
            pg
                    .setName(t.get(qParticipantCategory.name))
                    .setPhone(t.get(qParticipantCategory.phone))
                    .setCategory(getCategory(t))
                    .setPartyName(t.get(qParticipant.party.name))
                    .setAttendance(t.get(5, Long.class));
            json.add(pg);
        }
        return json;
    }

    public String getCategory(Tuple t) {
        boolean masterTrainer = Optional.ofNullable(t.get(qParticipantCategory.masterTrainer)).orElse(false);
        boolean fellow = Optional.ofNullable(t.get(qParticipantCategory.fellow)).orElse(false);
        if (masterTrainer && fellow) {
            return "Master Trainer and Fellow";
        }
        if (masterTrainer) {
            return "Master Trainer";
        }
        if (fellow) {
            return "Fellow";
        }
        return "";
    }

    public void generateCSVFromResult(Iterable<ParticipantAttendance> participantAttendances, PrintWriter out) {
        // create mapper and schema
        CsvMapper mapper = new CsvMapper();
        mapper.addMixIn(ParticipantAttendance.class, ParticipantAttendanceMixin.class);
        CsvSchema schema = mapper
                .schemaFor(ParticipantAttendance.class)
                .withHeader();
        ObjectWriter obj = mapper.writer(schema);
        try {
            out.print(obj.writeValueAsString(participantAttendances));
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
