package org.di.participantdb.controllers;

import java.security.Principal;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import lombok.Data;
import org.di.participantdb.enums.Gender;
import org.di.participantdb.models.*;
import org.di.participantdb.models.Participant;
import org.di.participantdb.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.rest.webmvc.RepositoryRestController;
import org.springframework.hateoas.PagedResources;
import org.springframework.hateoas.PagedResources.PageMetadata;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import static java.util.stream.Collectors.toList;
import static org.springframework.hateoas.mvc.ControllerLinkBuilder.linkTo;
import static org.springframework.hateoas.mvc.ControllerLinkBuilder.methodOn;
import com.fasterxml.jackson.databind.ObjectMapper;

@Data
class NewParticipantDetails {
    public String eventName;
    public Date eventDate;
    public String participantName;
    public String participantDesignation;
    public String participantEmail;
    public String participantPhone;
    public Gender participantGender;
    public int participantAge;
    public Long participantPartyId;
    public String participantOrganization;
    public String participantCommittee;
    public String participantWhichCommittee;
    public long participantDivision;
    public long participantDistrict;
    public long participantUpazila;
    public String whichAdministration;
    public long participantMunicipality;
    public long participantCityCorporation;
    public long participantUnion;
    public String participantRoleName;
    public long participantThana;
    public String participantWard;
}

@RepositoryRestController
@RequestMapping(path="/api/participants")
public class ParticipantController {

    private final ParticipantRepository participantRepository;
    private final EventRepository eventRepository;
    private final DesignationRepository designationRepository;
    private final OrganizationRepository organizationRepository;
    private final PartyRepository partyRepository;
    private final CommitteeRepository committeeRepository;
    private final ParticipantlogRepository participantlogRepository;

    HashMap<String, String> buildSuccessResponse(Long id, String status) {
        HashMap<String, String> vals = new HashMap<String, String>();
        vals.put("status", status);
        vals.put("id", Long.toString(id));
        return vals;
    }

    PagedResources<Participant> getPagedResourcesFromPage(Page<Participant> participants) {
        Collection<Participant> participantCollection = participants.getContent().stream().collect(toList());
        return new PagedResources<Participant>(participantCollection, new PageMetadata(participants.getSize(), participants.getNumber(), participants.getTotalElements()));
    }

    @GetMapping(path="/monthly")
    public ResponseEntity<?> getParticipantsForCurrentMonth(Principal user, Pageable page) {
        // SELECT *, to_char(date_trunc('month', txn_date), 'YY-Mon') AS month_created FROM pdb.participants
        // 
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        Page<Participant> participants = null;
        if (authorities.contains("ROLE_MANAGER")) {
            participants = participantRepository.findAll(page);
        } else if (authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_DIRECTOR") || authorities.contains("ROLE_MANAGER") || authorities.contains("ROLE_DATA_ENTRY")) {
            participants = participantRepository.findAllForUser(page);
        } else {
            participants = participantRepository.findByRoleNameIn(AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities()), page);
        }
        PagedResources<Participant> resources = getPagedResourcesFromPage(participants);
        resources.add(linkTo(methodOn(ParticipantController.class).getParticipants(user, page)).withSelfRel());
        return ResponseEntity.ok(resources);
    }


    @GetMapping(path="/byrole")
    public ResponseEntity<?> getParticipants(Principal user, Pageable page) {
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        Page<Participant> participants = null;
        if (authorities.contains("ROLE_MANAGER")) {
            participants = participantRepository.findAll(page);
        } else if (authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_DIRECTOR") || authorities.contains("ROLE_MANAGER") || authorities.contains("ROLE_DATA_ENTRY")) {
            participants = participantRepository.findAllForUser(page);
        } else {
            participants = participantRepository.findByRoleNameIn(AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities()), page);
        }
        PagedResources<Participant> resources = getPagedResourcesFromPage(participants);
        resources.add(linkTo(methodOn(ParticipantController.class).getParticipants(user, page)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @GetMapping(path="/pending")
    public ResponseEntity<?> getPendingParticipants(Principal user, Pageable page) {
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        Page<Participant> participants = null;
        if (authorities.contains("ROLE_MANAGER")) {
            participants = participantRepository.findByApprovalStatus(3, page);
        } else if (authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_DATA_ENTRY")) {
            participants = participantRepository.findPendingOrRejectedOrRevisedForCurrentRole(page);
        } else {
            participants = participantRepository.findForCurrentRole(AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities()), page);
        }
        PagedResources<Participant> resources = getPagedResourcesFromPage(participants);
        resources.add(linkTo(methodOn(ParticipantController.class).getPendingParticipants(user, page)).withSelfRel());
        return ResponseEntity.ok(resources);
    }


    @PostMapping(path="/save")
    public @ResponseBody HashMap<String, String> add(@RequestBody NewParticipantDetails newParticipant,
                                                     @RequestParam(name="participantId", required=false) Long participantId,
                                                     Principal user) {

        ObjectMapper mapper = new ObjectMapper();
        //Object to JSON in String
        try {
            String jsonInString = mapper.writeValueAsString(newParticipant);
            System.out.println(jsonInString);
            Participantlog participantLog = new Participantlog();
            participantLog.setParticipantdata(jsonInString);
            participantlogRepository.save(participantLog);
        } catch(Exception e){
            e.printStackTrace();
        }
        // find event name and date from given event information, names are supposed
        // to be unique and of similar format
        Event event = eventRepository.findByEventNameAndEventDate(newParticipant.eventName, newParticipant.eventDate);
        boolean newEvent = false;
        // create the event if does not exist in the database
        if (event == null) {
            newEvent = true;
            event = new Event(newParticipant.eventName, newParticipant.eventDate);
            eventRepository.save(event);
        }
        Participant participant = new Participant();
        int approvalStatus = 1;
        if(participantId != null) {
            participant = participantRepository.findById(participantId); 
            approvalStatus = participant.getApprovalStatus();
            participant.setEvent(event);
        } else {
            // find Participant by phone, we don't want multiple Participant to have
            // same phone number, we go through the phone numbers and try to update
            // existing participant if needed
            String[] phones = newParticipant.participantPhone.split(",");
            for (String phone : phones) {
                Participant p = participantRepository.findByPhoneContainingAndEvent(phone, event);
                if (p != null) {
                    participant = p;
                    break;
                }
            }
            // only set user name if new entry, so original owner does not get
            // replaced by admin user
            // TODO we need to log all the changes
            participant.setUserName(user.getName());
        }
        participant.setPhone(newParticipant.participantPhone);
        participant.setName(newParticipant.participantName);
        participant.setEvent(event);
        participant.setAge(newParticipant.participantAge);
        participant.setGender(newParticipant.participantGender);
        participant.setEmail(newParticipant.participantEmail);
        participant.setPhone(newParticipant.participantPhone);
        // Designation can be created on the fly, so we check if the Designation
        // exist in the database or not. Create if it does not exists
        Designation designation = designationRepository.findByName(newParticipant.participantDesignation);
        if (designation == null) {
            designation = new Designation(newParticipant.participantDesignation);
            designationRepository.save(designation);
        }
        participant.setDesignation(designation);
        // division, districts are fetched from location server, so only ID is
        // saved, we link them in JS code through API calls
        participant.setDivisionId(newParticipant.participantDivision);
        participant.setDistrictId(newParticipant.participantDistrict);
        Party party = partyRepository.findById(newParticipant.participantPartyId);
        // Organization can be created as same as Designation
        Organization org = organizationRepository.findByNameAndParty(newParticipant.participantOrganization, party);
        if (org == null) {
            org = new Organization();
            org.setName(newParticipant.participantOrganization);
            org.setParty(party);
            organizationRepository.save(org);
        }
        participant.setOrganization(org);
        participant.setThanaId(newParticipant.participantThana);
        participant.setWard(newParticipant.participantWard);
        participant.setUnionId(newParticipant.participantUnion);
        participant.setParty(party);
        participant.setInstitutename(newParticipant.participantWhichCommittee);
        // if Participant is non-party, no need to go through rest of the process
        if (party.getName().equals("NonParty")) {
            participantRepository.save(participant);
            return buildSuccessResponse(participant.getId(), "2");
        }
        // Political Party dependant data
        participant.setUpazilaId(newParticipant.participantUpazila);
        Committee committee = committeeRepository.findByName(newParticipant.participantCommittee);
        if (committee == null) {
            committee = new Committee();
            committee.setName(newParticipant.participantCommittee);
            committee.setExtraDetails(false);
            committeeRepository.save(committee);
        }
        participant.setCommittee(committee);
        if (newParticipant.whichAdministration != null) {
            if (newParticipant.whichAdministration.equals("Municipality")) {
                participant.setMunicipalityId(newParticipant.participantMunicipality);
                participant.setCitycorporationId(0l);
            } else {
                participant.setCitycorporationId(newParticipant.participantCityCorporation);
                participant.setMunicipalityId(0l);
            }
        }
        participant.setRoleName(newParticipant.participantRoleName);
        if (participantId != null && (approvalStatus == 0 || approvalStatus == 1 || approvalStatus == 2)) {
            participant.setApprovalStatus(2);
        } else {
            participant.setApprovalStatus(1);
        }
        participantRepository.save(participant);
        return buildSuccessResponse(participant.getId(), "1");
    }


    @Autowired
    public ParticipantController(ParticipantRepository participantRepository,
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
}
