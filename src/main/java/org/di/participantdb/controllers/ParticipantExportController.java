package org.di.participantdb.controllers;

import com.fasterxml.jackson.annotation.JsonIgnoreType;
import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.dataformat.csv.CsvMapper;
import com.fasterxml.jackson.dataformat.csv.CsvSchema;
import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.formats.ParticipantMixin;
import org.di.participantdb.models.Participant;
import org.di.participantdb.repositories.ParticipantNonPagedRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.repository.query.Param;
import org.springframework.hateoas.Resources;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;

import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.security.Principal;
import java.util.Optional;

@Controller
@RequestMapping(path = "/participants/export")
public class ParticipantExportController extends ParticipantControllerBase {
    private final ParticipantNonPagedRepository participantRepository;


    @Autowired
    public ParticipantExportController(ParticipantNonPagedRepository participantRepository) {
        this.participantRepository = participantRepository;
    }

    @Transactional(readOnly = true)
    @RequestMapping(value="/report")
    public void report(Principal user, @Param("filter") Optional<String> filter, HttpServletResponse response) {


    }

    void generateCSVFromResult(Iterable<Participant> participants, PrintWriter out) throws IOException {
        // create mapper and schema
        CsvMapper mapper = new CsvMapper();
        mapper.addMixIn(Participant.class, ParticipantMixin.class);
        CsvSchema schema = mapper
                .schemaFor(Participant.class)
                .withHeader();

        ObjectWriter obj = mapper.writer(schema);
        try {
            out.print(obj.writeValueAsString(participants));
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @Transactional(readOnly=true)
    @RequestMapping(value = "/all", method = RequestMethod.GET)
    public void getAllForUser(Principal user, @Param("filter") Optional<String> filter, HttpServletResponse response) throws IOException {
        response.addHeader("Content-Type", "application/csv");
        response.addHeader("Content-Disposition", "attachment; filename=all.csv");
        response.setCharacterEncoding("UTF-8");
        Optional<BooleanExpression> conditions = getResponseEntity(user, filter, false);
        Iterable<Participant> participants = participantRepository.findAll(conditions.orElse(null));
        generateCSVFromResult(participants, response.getWriter());
    }

    @Transactional(readOnly=true)
    @RequestMapping(value = "/pending", method = RequestMethod.GET)
    public void getPendingForUser(Principal user, @Param("filter") Optional<String> filter, HttpServletResponse response) throws IOException {
        response.addHeader("Content-Type", "application/csv");
        response.addHeader("Content-Disposition", "attachment; filename=all.csv");
        response.setCharacterEncoding("UTF-8");
        Optional<BooleanExpression> conditions = getResponseEntity(user, filter, true);
        if(!conditions.isPresent())  {
            throw new IOException();
        }
        Iterable<Participant> participants = participantRepository.findAll(conditions.get());
        generateCSVFromResult(participants, response.getWriter());
    }
}
