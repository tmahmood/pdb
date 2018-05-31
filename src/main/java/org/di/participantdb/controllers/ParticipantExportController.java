package org.di.participantdb.controllers;

import java.io.DataOutput;
import java.io.IOException;
import java.io.PrintWriter;
import java.security.Principal;
import java.util.Collection;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;

import com.fasterxml.jackson.core.FormatSchema;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.dataformat.csv.CsvMapper;
import com.fasterxml.jackson.dataformat.csv.CsvSchema;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.Participantlog;
import org.di.participantdb.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.Resources;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.Part;

import static java.util.stream.Collectors.toList;
import static org.springframework.hateoas.mvc.ControllerLinkBuilder.linkTo;
import static org.springframework.hateoas.mvc.ControllerLinkBuilder.methodOn;

@Controller
@RequestMapping(path = "/participants/export")
public class ParticipantExportController {
    private final ParticipantNonPagedRepository participantRepository;
    private final EventRepository eventRepository;
    private final DesignationRepository designationRepository;
    private final OrganizationRepository organizationRepository;
    private final PartyRepository partyRepository;
    private final CommitteeRepository committeeRepository;
    private final ParticipantlogRepository participantlogRepository;


    @Autowired
    public ParticipantExportController(ParticipantNonPagedRepository participantRepository,
                                       EventRepository eventRepository,
                                       DesignationRepository designationRepository,
                                       OrganizationRepository organizationRepository,
                                       PartyRepository partyRepository,
                                       CommitteeRepository committeeRepository,
                                       ParticipantlogRepository participantlogRepository
    ) {
        this.participantRepository = participantRepository;
        this.participantlogRepository = participantlogRepository;
        this.eventRepository = eventRepository;
        this.designationRepository = designationRepository;
        this.organizationRepository = organizationRepository;
        this.partyRepository = partyRepository;
        this.committeeRepository = committeeRepository;
    }

    @GetMapping(path = "/pending", produces="application/csv")
    @Transactional(readOnly = true)
    public void exportPendingParticipants(Principal user, HttpServletResponse response) throws IOException {
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        Stream<Participant> participants;
        if (authorities.contains("ROLE_MANAGER")) {
            participants = participantRepository.findByApprovalStatus(3);
        } else if (authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_DATA_ENTRY")) {
            participants = participantRepository.findPendingOrRejectedOrRevisedForCurrentRole();
        } else {
            participants = participantRepository.findForCurrentUserRole(
                    AuthorityUtils.authorityListToSet(
                            ((Authentication) user).getAuthorities()
                    )
            );
        }
        generateCSVFromResult(participants);
    }

    void generateCSVFromResult(Stream<Participant> participants) throws IOException {
        Stream<Participant> participantStream = participants;
        // create mapper and schema
        CsvMapper mapper = new CsvMapper();
        CsvSchema schema = mapper.schemaFor(Participant.class);
        schema = schema.withColumnSeparator('\t');
        ObjectWriter out = mapper.writer(schema.withUseHeader(true));
        participantStream.forEach(participant -> {
            try {
                out.writeValueAsString(participant);
            } catch (IOException e) {
                e.printStackTrace();
            }
        });
    }
}
