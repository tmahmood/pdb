package org.di.participantdb.services;

import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.dataformat.csv.CsvMapper;
import com.fasterxml.jackson.dataformat.csv.CsvSchema;
import com.querydsl.core.Tuple;
import com.querydsl.jpa.impl.JPAQuery;
import org.apache.tomcat.util.http.fileupload.IOUtils;
import org.di.participantdb.controllers.ParticipantAttendance;
import org.di.participantdb.formats.EventMixin;
import org.di.participantdb.formats.ParticipantAttendanceMixin;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.EventDetailsProjection;
import org.di.participantdb.models.QParticipant;
import org.di.participantdb.models.QParticipantCategory;
import org.di.participantdb.repositories.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.CollectionModel;
import org.springframework.stereotype.Component;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import javax.servlet.http.HttpServletResponse;
import java.io.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.zip.ZipEntry;
import java.util.zip.ZipException;
import java.util.zip.ZipOutputStream;

@Component
public class ParticipantCategoryService {

    @PersistenceContext
    private final EntityManager em;

    private QParticipantCategory qParticipantCategory = QParticipantCategory.participantCategory;
    private QParticipant qParticipant = QParticipant.participant;
    private EventRepository eventRepository;

    @Autowired
    public ParticipantCategoryService(EntityManager em, EventRepository eventRepository) {
        this.em = em;
        this.eventRepository = eventRepository;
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

    public CollectionModel<EntityModel<ParticipantAttendance>> toJson(List<Tuple> results) {
        return CollectionModel.wrap(convertTuplesToListOfObjects(results));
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

    private String getCategory(Tuple t) {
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

    public void exportParticipatedEvents(HttpServletResponse response) throws IOException {
        ZipOutputStream zipOutputStream = new ZipOutputStream(response.getOutputStream());
        List<ParticipantAttendance> attendances = convertTuplesToListOfObjects(findAttendance());
        // create mapper and schema
        CsvMapper mapper = new CsvMapper();
        mapper.addMixIn(EventDetailsProjection.class, EventMixin.class);
        CsvSchema schema = mapper
                .schemaFor(EventDetailsProjection.class)
                .withHeader();
        ObjectWriter obj = mapper.writer(schema);
        // go through attendances
        for (ParticipantAttendance attendance : attendances) {
            Iterable<EventDetailsProjection> eventDetailsProjections = eventRepository.eventsWithParticipantPhone(attendance.getPhone());
            try {
                zipOutputStream.putNextEntry(
                        new ZipEntry(
                                attendance.getName() + "_" + attendance.getPhone() + ".csv"
                        ));
                IOUtils.copy(
                        new ByteArrayInputStream(getParticipantsEventsAsCSV(eventDetailsProjections, obj)),
                        zipOutputStream
                );
                zipOutputStream.closeEntry();
            } catch (ZipException e) {
                e.printStackTrace();
            }
        }
        zipOutputStream.finish();
    }

    private byte[] getParticipantsEventsAsCSV(Iterable<EventDetailsProjection> eventDetailsProjections, ObjectWriter obj) {
        ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
        PrintWriter out = new PrintWriter(byteArrayOutputStream);
        try {
            out.print(obj.writeValueAsString(eventDetailsProjections));
        } catch (IOException e) {
            e.printStackTrace();
        }
        out.close();
        return byteArrayOutputStream.toByteArray();
    }
}
