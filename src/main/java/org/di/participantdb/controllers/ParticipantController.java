package org.di.participantdb.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.querydsl.core.types.dsl.BooleanExpression;
import lombok.Data;
import org.di.participantdb.enums.Gender;
import org.di.participantdb.models.*;
import org.di.participantdb.models.QParticipant;
import org.di.participantdb.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.data.rest.webmvc.RepositoryRestController;
import org.springframework.hateoas.PagedResources;
import org.springframework.hateoas.PagedResources.PageMetadata;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.*;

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

class Approvals {
    public static final int REJECTED = 0;
    public static final int NEW = 1;
    public static final int REVISED = 2;
    public static final int TEAM = 3;
    public static final int FINAL = 4;
}

@RepositoryRestController
@RequestMapping(path = "/api/participants")
class ParticipantController extends ParticipantControllerBase {
    private final ApprovalRepository approvalRepository;
    private final ParticipantRepository participantRepository;
    private final EventRepository eventRepository;
    private final DesignationRepository designationRepository;
    private final OrganizationRepository organizationRepository;
    private final PartyRepository partyRepository;
    private final CommitteeRepository committeeRepository;
    private final ParticipantlogRepository participantlogRepository;
    private final HashMap<Integer, HttpStatus> approvalStatusCode;
    private final HashMap<Integer, String> approvalStatusMessages;

    @Autowired
    public ParticipantController(ParticipantRepository participantRepository,
                                 EventRepository eventRepository,
                                 DesignationRepository designationRepository,
                                 OrganizationRepository organizationRepository,
                                 PartyRepository partyRepository,
                                 CommitteeRepository committeeRepository,
                                 ParticipantlogRepository participantlogRepository,
                                 ApprovalRepository approvalRepository
    ) {
        this.participantRepository = participantRepository;
        this.approvalRepository = approvalRepository;
        this.participantlogRepository = participantlogRepository;
        this.eventRepository = eventRepository;
        this.designationRepository = designationRepository;
        this.organizationRepository = organizationRepository;
        this.partyRepository = partyRepository;
        this.committeeRepository = committeeRepository;
        approvalStatusMessages = new HashMap<>();
        approvalStatusMessages.put(0, "Success");
        approvalStatusMessages.put(1, "Could not find any matching participants");
        approvalStatusMessages.put(2, "You're not allowed to make change");
        approvalStatusMessages.put(3, "FAILED TO SAVE");
        approvalStatusCode = new HashMap<>();
        approvalStatusCode.put(0, HttpStatus.ACCEPTED);
        approvalStatusCode.put(1, HttpStatus.NOT_FOUND);
        approvalStatusCode.put(2, HttpStatus.FORBIDDEN);
        approvalStatusCode.put(3, HttpStatus.BAD_REQUEST);
    }

    HashMap<String, String> buildSuccessResponse(Long id, String status) {
        HashMap<String, String> vals = new HashMap<>();
        vals.put("status", status);
        vals.put("id", Long.toString(id));
        return vals;
    }
    //
    // * DATA_ENTRY_USER
    //   * Only view entries made by the user
    //   * Edit/Delete entries made by the user //   * No approval access
    // * TEAM LEADER
    //   * Only view entries belongs to the team
    //   * Edit/Delete entries made for the team
    //   * Approve Team
    // * MANAGER/ADMIN/DIRECTOR
    //   * View all entries
    //   * Edit/Delete all entries
    //   * Only Approve Team level approved data

    @PostMapping(path="/approveAll")
    public @ResponseBody HashMap<Long, String> approveAll(Principal user, @RequestBody ArrayList<Long> participantIds) {
        HashMap<Long, String> approvalIds = new HashMap<>();
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        // go through all the approvals
        participantIds.forEach((participantId) -> {
            int k = approveParticipant(participantId, approvalRepository, user);
            approvalIds.put(participantId, approvalStatusMessages.get(k));
        });
        return approvalIds;
    }


    @RestResource
    @RequestMapping(path="/{id}/good", method = RequestMethod.GET)
    public ResponseEntity<?> goodParticipant(Principal user, @PathVariable("id") Long id) {
        int k = approveParticipant(id, approvalRepository, user);
        HttpStatus status = approvalStatusCode.get(k);
        String body = approvalStatusMessages.get(k);
        return ResponseEntity.status(status).body(body);
    }

    public int approveParticipant(Long id, ApprovalRepository approvalRepository, Principal user) {
        Participant participant = participantRepository.findById(id);
        if (participant == null) {
            HashMap<String, String> err = new HashMap<>();
            return 1;
        }
        approvalRepository.deletePreviousRejectedFields(participant);
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        // is it being approved by team? or research. If participant role
        // and current user's role are same we can consider it's team level
        // approval. Only managers can approve to final, otherwise we
        // consider it as a problem
        if (authorities.contains(participant.getRoleName()) && participant.getApprovalStatus() <= 3) {
            participant.setApprovalStatus(3);
        } else if(authorities.contains("ROLE_MANAGER")) {
            participant.setApprovalStatus(4);
        } else {
            // user do not have permission to make change, Set it as error
            return 2;
        }
        try {
            participantRepository.save(participant);
            return 0;
        } catch (Exception ex) {
            return 3;
        }
    }

    @Transactional(readOnly=true)
    @GetMapping(path = "/")
    public ResponseEntity<?> getAllForUser(Principal user, Pageable page, @Param("filter") Optional<String> filter) {
        Page<Participant> participants;
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        QParticipant qparticipant = QParticipant.participant;
        Optional<BooleanExpression> conditions;
        try {
            conditions = getFiltering(filter, qparticipant);
        } catch(Exception e){
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid filtering");
        }
        if (isRoleTeamLeader(authorities)) {
            conditions = getManagementConditions(conditions, authorities, qparticipant);
            if (!conditions.isPresent()) {
                return ResponseEntity.status(org.springframework.http.HttpStatus.FORBIDDEN)
                                     .body("Could not found correct user");
            }
        } else if (!userIsaManager(authorities)){
            BooleanExpression userNameEq = qparticipant.userName.eq(user.getName());
            conditions = Optional.of(
                    conditions.map(condition -> userNameEq.and(condition))
                            .orElse(userNameEq)
            );
        }
        participants = participantRepository.findAll(conditions.orElse(null), page);
        if (participants == null) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT).body("Could not find any matching participants");
        }
        PagedResources<Participant> resources = getPagedResourcesFromPage(participants);
        resources.add(linkTo(methodOn(ParticipantController.class).getAllForUser(user, page, filter)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    private Optional<BooleanExpression> getManagementConditions(Optional<BooleanExpression> conditions, Set<String> authorities, QParticipant qparticipant) {
        String userRole = null;
        for (String role : authorities) {
            if (role.startsWith("ROLE_TEAM_")) {
                userRole = role;
                break;
            }
        }
        if (userRole == null) {
            return Optional.empty();
        }
        BooleanExpression userRoleEq = qparticipant.roleName.eq(userRole);
        return conditions.map(condition -> Optional.of(userRoleEq.and(condition)))
                        .orElseGet(() -> Optional.of(userRoleEq));
    }

    @Transactional(readOnly=true)
    @GetMapping(path = "/pending")
    public ResponseEntity<?> getPendingForUser(Principal user, Pageable page, @Param("filter") Optional<String> filter) {
        Optional<BooleanExpression> conditions = getResponseEntity(user, filter, true);
        if(!conditions.isPresent())  {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Could not found correct user");
        }
        Page<Participant> participants = participantRepository.findAll(conditions.get(), page);
        PagedResources<Participant> resources = getPagedResourcesFromPage(participants);
        resources.add(linkTo(methodOn(ParticipantController.class).getPendingForUser(user, page, filter)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    PagedResources<Participant> getPagedResourcesFromPage(Page<Participant> participants) {
        Collection<Participant> participantCollection = new ArrayList<>(participants.getContent());
        return new PagedResources<>(participantCollection, new PageMetadata(participants.getSize(), participants.getNumber(), participants.getTotalElements()));
    }

    @PostMapping(path = "/save")
    public @ResponseBody HashMap<String, String> add(@RequestBody NewParticipantDetails newParticipant,
                                @RequestParam(name = "participantId", required = false) Long participantId,
                                Principal user) {
        logParticipantEntry(newParticipant);
        // find event name and date from given event information, names are supposed
        // to be unique and of similar format
        Event event = eventRepository.findByEventNameAndEventDate(newParticipant.eventName, newParticipant.eventDate);
        // create the event if does not exist in the database
        if (event == null) {
            event = new Event(newParticipant.eventName, newParticipant.eventDate);
            // THIS IS A BAD CODE
            // hibernate sequences are sometimes not synced with the database, which causes constraint error. which is
            // annoying, so this hack keep trying to get the sequence to sync with database ignoring the pkey error
            int tries = 0;
            while (true) {
                try {
                    eventRepository.save(event);
                    break;
                } catch (Exception e) {
                    tries++;
                    if (tries > 10) {
                        throw e;
                    }
                }
            }
        }
        Participant participant = new Participant();
        int approvalStatus = 1;
        participant.setApprovalStatus(approvalStatus);
        if (participantId != null) { // are we editing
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
        if (participantId != null && (approvalStatus == 0 || approvalStatus == 1 || approvalStatus == 2)) {
            participant.setApprovalStatus(2);
        } else {
            participant.setApprovalStatus(1);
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
        participant.setRoleName(newParticipant.participantRoleName);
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
                participant.setCitycorporationId(0L);
            } else {
                participant.setCitycorporationId(newParticipant.participantCityCorporation);
                participant.setMunicipalityId(0L);
            }
        }
        participantRepository.save(participant);
        return buildSuccessResponse(participant.getId(), "1");
    }

    private void logParticipantEntry(NewParticipantDetails newParticipant) {
        ObjectMapper mapper = new ObjectMapper();
        //Object to JSON in String
        try {
            String jsonInString = mapper.writeValueAsString(newParticipant);
            Participantlog participantLog = new Participantlog();
            participantLog.setParticipantdata(jsonInString);
            participantlogRepository.save(participantLog);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
