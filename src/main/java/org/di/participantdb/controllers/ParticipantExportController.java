package org.di.participantdb.controllers;

import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.dataformat.csv.CsvMapper;
import com.fasterxml.jackson.dataformat.csv.CsvSchema;
import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.formats.ParticipantMixin;
import org.di.participantdb.models.Participant;
import org.di.participantdb.pojos.SearchAttributes;
import org.di.participantdb.repositories.ParticipantNonPagedRepository;
import org.di.participantdb.services.ParticipantListingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;

import javax.servlet.http.HttpServletResponse;
import javax.validation.Valid;
import java.io.IOException;
import java.io.PrintWriter;
import java.security.Principal;
import java.util.Optional;

@Controller
@RequestMapping(path = "/participants/export")
public class ParticipantExportController {
    private final ParticipantNonPagedRepository participantRepository;
    private ParticipantListingService participantListingService;


    @Autowired
    public ParticipantExportController(ParticipantNonPagedRepository participantRepository, ParticipantListingService participantListingService) {
        this.participantRepository = participantRepository;
        this.participantListingService = participantListingService;
    }

    private void generateCSVFromResult(Iterable<Participant> participants, PrintWriter out) {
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

    private void updateResponse(HttpServletResponse response) {
        response.addHeader("Content-Type", "application/csv");
        response.addHeader("Content-Disposition", "attachment; filename=all.csv");
        response.setCharacterEncoding("UTF-8");
    }

    @Transactional(readOnly = true)
    @RequestMapping(value = "/all", method = RequestMethod.GET)
    public void getAllForUser(Principal user, HttpServletResponse response, @Valid ParticipantRequestAttributes pageAttributes) throws IOException {
        updateResponse(response);
        BooleanExpression conditions = participantListingService.buildConditions(
                new SearchAttributes().onlyPending(false).signedInUser(user)
                        .filterBy(pageAttributes.filter).onlyDeleted(false)
                        .searchBy(pageAttributes.search));
        Iterable<Participant> participants = participantRepository.findAll(conditions);
        generateCSVFromResult(participants, response.getWriter());
    }

    @Transactional(readOnly=true)
    @RequestMapping(value = "/pending", method = RequestMethod.GET)
    public void getPendingForUser(Principal user, @Param("filter") Optional<String> filter, HttpServletResponse response, Optional<String> search) throws IOException {
        updateResponse(response);
        BooleanExpression conditions = participantListingService.buildConditions(
                new SearchAttributes().onlyPending(false)
                        .filterBy(filter).onlyDeleted(false).signedInUser(user)
                        .searchBy(search));
        Iterable<Participant> participants = participantRepository.findAll(conditions);
        generateCSVFromResult(participants, response.getWriter());
    }
}
