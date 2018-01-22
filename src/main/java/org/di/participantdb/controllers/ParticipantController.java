package org.di.participantdb.controllers;

import org.springframework.security.core.Authentication;
import java.security.Principal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.rest.webmvc.RepositoryRestController;
import org.springframework.hateoas.Resources;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.http.ResponseEntity;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import java.util.Date;
import java.util.List;
import java.util.ArrayList;
import java.util.Set;
import java.util.HashMap;
import org.di.participantdb.enums.Gender;
import lombok.Data;
import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.security.core.authority.AuthorityUtils;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import static org.springframework.hateoas.mvc.ControllerLinkBuilder.linkTo;
import static org.springframework.hateoas.mvc.ControllerLinkBuilder.methodOn;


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
    public String participantPartyAffliation;
    public String participantOrganization;
    public String participantCommittee;
    public String participantWhichCommittee;
    public long participantDivision;
    public long participantDistrict;
    public long participantUpazila;
    public String participantMunicipality;
    public long participantCityCorporation;
    public String participantUnionWard;
    public String participantRoleName;
}

@Data
class ApprovalLogEntry {
    public List<Integer> approve;
    public List<Integer> reject;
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
    private final MunicipalityRepository municipalityRepository;
    private final ApprovalRepository approvalRepository;

    HashMap<String, String> buildSuccessResponse(Long id) {
        HashMap<String, String> vals = new HashMap<String, String>();
        vals.put("status", "1");
        vals.put("id", Long.toString(id));
        return vals;
    }

    private Long saveEntry(int status, Long item, Principal user) {
        Participant p = participantRepository.findById(item);
        Approval entry = new Approval();
        entry.setUserName(user.getName());
        entry.setNote("");
        entry.setApprovalStatus(p.getApprovalStatus() + 1);
        entry.setParticipant(p);
        approvalRepository.save(entry);
        if (status == 1) {
            p.setApprovalStatus(p.getApprovalStatus() + 1);
        } else {
            p.setApprovalStatus(0);
        }
        participantRepository.save(p);
        return entry.getId();
    }

    @PostMapping(path="/update/approvals")
    public @ResponseBody List<Long> updateApprovals(@RequestBody ApprovalLogEntry approvals, Principal user) {
        List<Long> approvalIds = new ArrayList<>();
        approvals.approve.forEach((item) -> {
            approvalIds.add(saveEntry(1, item.longValue(), user));
        });
        approvals.reject.forEach((item) -> {
            approvalIds.add(saveEntry(0, item.longValue(), user));
        });
        return approvalIds;
    }

    @GetMapping(path="/byrole")
    public ResponseEntity<?> getParticipants(Principal user) {
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        List<Participant> participants = null;
        if (authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_DIRECTOR") || authorities.contains("ROLE_MANAGER") || authorities.contains("ROLE_DATA_ENTRY")) {
            participants = participantRepository.findAll();
        } else {
            participants = participantRepository.findByRoleNameIn(AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities()));
        }
        Resources<Participant> resources = new Resources<>(participants);
        resources.add(linkTo(methodOn(ParticipantController.class).getParticipants(user)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @GetMapping(path="/pending")
    public ResponseEntity<?> getPendingParticipants(Principal user) {
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        List<Participant> participants = null;
        if (authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_DATA_ENTRY")) {
            participants = participantRepository.findPendingOrRejectedForCurrentRole();
        } else {
            participants = participantRepository.findForCurrentRole(AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities()));
        }
        Resources<Participant> resources = new Resources<>(participants);
        resources.add(linkTo(methodOn(ParticipantController.class).getParticipants(user)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    @PostMapping(path="/save")
    public @ResponseBody HashMap<String, String> add(@RequestBody NewParticipantDetails newParticipant, Principal user) {
        Event event = eventRepository.findByEventNameAndEventDate(newParticipant.eventName, newParticipant.eventDate);
        Participant participant = new Participant();
        boolean newEvent = false;
        if (event == null) {
            newEvent = true;
            event = new Event(newParticipant.eventName, newParticipant.eventDate);
            eventRepository.save(event);
        }
        if (!newEvent) {
            String[] phones = newParticipant.participantPhone.split(",");
            for (String phone : phones) {
                Participant p = participantRepository.findByPhoneContainingAndEvent(phone, event);
                if (p != null) {
                    p.setPhone(newParticipant.participantPhone);
                    participantRepository.save(p);
                    return buildSuccessResponse(p.getId());
                }
            }
        }
        participant.setName(newParticipant.participantName);
        participant.setEvent(event);
        participant.setAge(newParticipant.participantAge);
        participant.setGender(newParticipant.participantGender);
        participant.setEmail(newParticipant.participantEmail);
        participant.setPhone(newParticipant.participantPhone);
        Designation designation = designationRepository.findByName(newParticipant.participantDesignation);
        if (designation == null) {
            designation = new Designation(newParticipant.participantDesignation);
            designationRepository.save(designation);
        }
        participant.setDesignation(designation);
        participant.setDivisionId(newParticipant.participantDivision);
        participant.setDistrictId(newParticipant.participantDistrict);
        Party party = partyRepository.findByName(newParticipant.participantPartyAffliation);
        Organization org = organizationRepository.findByNameAndParty(newParticipant.participantOrganization, party);
        if (org == null) {
            org = new Organization();
            org.setName(newParticipant.participantOrganization);
            org.setParty(party);
            organizationRepository.save(org);
        }
        participant.setOrganization(org);
        participant.setUnionWard(newParticipant.participantUnionWard);
        participant.setParty(party);
        if (newParticipant.participantPartyAffliation.equals("NonParty")) {
            participantRepository.save(participant);
            return buildSuccessResponse(participant.getId());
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
        if (newParticipant.participantMunicipality == null || newParticipant.participantMunicipality.equals("")) {
            participant.setCitycorporationId(newParticipant.participantCityCorporation);
        } else {
            Municipality municipality = municipalityRepository.findByNameAndDivisionId(newParticipant.participantMunicipality,
                                                                                       newParticipant.participantDivision);
            if (municipality == null) {
                municipality = new Municipality();
                municipality.setName(newParticipant.participantMunicipality);
                municipality.setDivisionId(newParticipant.participantDivision);
                municipalityRepository.save(municipality);
            }
            participant.setMunicipality(municipality);
        }
        participant.setUserName(user.getName());
        participant.setRoleName(newParticipant.participantRoleName);
        participant.setApprovalStatus(1);
        participantRepository.save(participant);
        return buildSuccessResponse(participant.getId());
    }


    @Autowired
    public ParticipantController(ParticipantRepository participantRepository, EventRepository eventRepository,
                                 DesignationRepository designationRepository, OrganizationRepository organizationRepository,
                                 PartyRepository partyRepository, CommitteeRepository committeeRepository,
                                    MunicipalityRepository municipalityRepository, ApprovalRepository approvalRepository) {
        this.participantRepository = participantRepository;
        this.eventRepository = eventRepository;
        this.designationRepository = designationRepository;
        this.organizationRepository = organizationRepository;
        this.partyRepository = partyRepository;
        this.committeeRepository = committeeRepository;
        this.municipalityRepository = municipalityRepository;
        this.approvalRepository = approvalRepository;
    }
}
