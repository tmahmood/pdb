package org.di.participantdb.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.querydsl.core.Tuple;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQuery;
import lombok.*;
import lombok.experimental.Accessors;
import org.apache.commons.lang3.StringUtils;
import org.di.participantdb.UserTypeDetect;
import org.di.participantdb.assembler.ParticipantResourceAssembler;
import org.di.participantdb.enums.Gender;
import org.di.participantdb.models.*;
import org.di.participantdb.models.QParticipant;
import org.di.participantdb.repositories.*;
import org.di.participantdb.usertypedetect.ManagerUser;
import org.di.participantdb.usertypedetect.TeamLeaderUser;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.hateoas.PagedResources;
import org.springframework.hateoas.PagedResources.PageMetadata;
import org.springframework.hateoas.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import javax.servlet.http.HttpServletResponse;
import java.security.Principal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

import static org.springframework.hateoas.mvc.ControllerLinkBuilder.linkTo;
import static org.springframework.hateoas.mvc.ControllerLinkBuilder.methodOn;

@Accessors(chain = true)
@Data
class NewParticipantDetails {
    public Event event;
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

@Controller
@RestResource
@RequestMapping(path = "/api/participants")
class ParticipantController extends ParticipantControllerBase {
    private final ApprovalRepository approvalRepository;
    private final ParticipantRepository participantRepository;
    private final EventRepository eventRepository;
    private final DesignationRepository designationRepository;
    private final OrganizationRepository organizationRepository;
    private final PartyRepository partyRepository;
    private final CommitteeRepository committeeRepository;
    private final DivisionRepository divisionRepository;
    private final DistrictRepository districtRepository;
    private final UpazilaRepository upazilaRepository;
    private final UnionRepository unionRepository;
    private final ThanaRepository thanaRepository;
    private final CitycorporationRepository citycorporationRepository;
    private final MunicipalityRepository municipalityRepository;
    private final ParticipantlogRepository participantlogRepository;
    private final SkipConditionRepository skipConditionRepository;
    private final HashMap<HttpStatus, String> approvalStatusMessages;

    private QParticipant qParticipant = QParticipant.participant;

    @PersistenceContext
    EntityManager em;

    private ParticipantResourceAssembler participantResourceAssembler;

    @Autowired
    public ParticipantController(ParticipantRepository participantRepository,
                                 EventRepository eventRepository,
                                 DesignationRepository designationRepository,
                                 OrganizationRepository organizationRepository,
                                 PartyRepository partyRepository,
                                 CommitteeRepository committeeRepository,
                                 ParticipantlogRepository participantlogRepository,
                                 ApprovalRepository approvalRepository,
                                 DivisionRepository divisionRepository,
                                 DistrictRepository districtRepository,
                                 UpazilaRepository upazilaRepository,
                                 UnionRepository unionRepository,
                                 ThanaRepository thanaRepository,
                                 CitycorporationRepository citycorporationRepository,
                                 MunicipalityRepository municipalityRepository,
                                 SkipConditionRepository skipConditionRepository,
                                 ParticipantResourceAssembler participantResourceAssembler) {
        this.participantRepository = participantRepository;
        this.approvalRepository = approvalRepository;
        this.participantlogRepository = participantlogRepository;
        this.eventRepository = eventRepository;
        this.designationRepository = designationRepository;
        this.organizationRepository = organizationRepository;
        this.partyRepository = partyRepository;
        this.committeeRepository = committeeRepository;
        this.divisionRepository = divisionRepository;
        this.districtRepository = districtRepository;
        this.upazilaRepository = upazilaRepository;
        this.unionRepository = unionRepository;
        this.thanaRepository = thanaRepository;
        this.citycorporationRepository = citycorporationRepository;
        this.municipalityRepository = municipalityRepository;
        this.skipConditionRepository = skipConditionRepository;
        this.participantResourceAssembler = participantResourceAssembler;

        approvalStatusMessages = new HashMap<>();
        approvalStatusMessages.put(HttpStatus.ACCEPTED, "Success");
        approvalStatusMessages.put(HttpStatus.NOT_FOUND, "Could not find any matching participants");
        approvalStatusMessages.put(HttpStatus.FORBIDDEN, "You're not allowed to make change");
        approvalStatusMessages.put(HttpStatus.BAD_REQUEST, "FAILED TO SAVE");
    }

    //
    // * DATA_ENTRY_USER
    //   * Only view entries made by the user
    //   * Edit/Delete entries made by the user //   * No approval access
    // * REGIONAL Approval
    //   * Approve data entered by DATA_ENTRY_USER belonging to same region
    // * TEAM LEADER
    //   * Only view entries belongs to the team
    //   * Edit/Delete entries made for the team
    //   * Approve Team
    // * MANAGER/ADMIN/DIRECTOR
    //   * View all entries
    //   * Edit/Delete all entries
    //   * Only Approve Team level approved data

    @PostMapping(path = "/approveAll")
    public @ResponseBody
    HashMap<Long, String> approveAll(Principal user, @RequestBody ArrayList<Long> participantIds) {
        HashMap<Long, String> approvalIds = new HashMap<>();
        // go through all the approvals
        participantIds.forEach((participantId) -> {
            HttpStatus k = approveParticipant(participantId, approvalRepository, user);
            approvalIds.put(participantId, approvalStatusMessages.get(k));
        });
        return approvalIds;
    }

    private ResponseEntity<?> returnResponse(HttpStatus status) {
        String body = approvalStatusMessages.get(status);
        return ResponseEntity.status(status).body(body);
    }

    @RestResource
    @RequestMapping(path = "/{id}/trash", method = RequestMethod.GET)
    public ResponseEntity<?> softDelete(Principal user, @PathVariable("id") Long id) {
        return trashOrRestoreParticipant(id, true);
    }

    @RestResource
    @RequestMapping(path = "/{id}/restore", method = RequestMethod.GET)
    public ResponseEntity<?> restoreFromTrash(Principal user, @PathVariable("id") Long id) {
        return trashOrRestoreParticipant(id, false);
    }

    private ResponseEntity<?> trashOrRestoreParticipant(@PathVariable("id") Long id, boolean delete) {
        Optional<Participant> _participant = participantRepository.findById(id);
        if (!_participant.isPresent()) {
            return returnResponse(HttpStatus.NOT_FOUND);
        }
        Participant participant = _participant.get();
        participant.setDeleted(delete);
        participantRepository.save(participant);
        return returnResponse(HttpStatus.ACCEPTED);
    }

    @RestResource
    @RequestMapping(path = "/{id}/good", method = RequestMethod.GET)
    public ResponseEntity<?> goodParticipant(Principal user, @PathVariable("id") Long id) {
        HttpStatus k = approveParticipant(id, approvalRepository, user);
        return returnResponse(k);
    }

    private HttpStatus approveParticipant(Long id, ApprovalRepository approvalRepository, Principal user) {

        Optional<Participant> _participant = participantRepository.findById(id);
        if (!_participant.isPresent()) {
            return HttpStatus.NOT_FOUND;
        }
        Participant participant = _participant.get();
        Set<String> authorities = getAuthorities(user);
        int approvalStatus;
        UserTypeDetect userType = UserTypeDetect.findUserType(authorities);
        if (userType.canApprove(participant)) {
            approvalStatus = userType.getApprovalLevel();
        } else {
            return HttpStatus.FORBIDDEN;
        }
        approvalRepository.deletePreviousRejectedFields(participant);
        try {
            participant.setApprovalStatus(approvalStatus);
            participantRepository.save(participant);
            return HttpStatus.ACCEPTED;
        } catch (Exception ex) {
            return HttpStatus.BAD_REQUEST;
        }
    }

    private ResponseEntity<PagedResources<Resource<Participant>>> returnResult(Principal user, Pageable page, Optional<String> filter,
                                                                               boolean isDeleted, boolean pending, Optional<String> search) {
        Optional<BooleanExpression> conditions = getResponseEntity(user, filter, pending, isDeleted, search);
        Page<Participant> participants = participantRepository.findAll(conditions.orElse(null), page);
        PagedResources<Resource<Participant>> resources = getPagedResourcesFromPage(participants);
        if (isDeleted) {
            resources.add(linkTo(methodOn(ParticipantController.class).fromTrash(user, page, filter, search)).withSelfRel());
        } else if (pending) {
            resources.add(linkTo(methodOn(ParticipantController.class).getPendingForUser(user, page, filter, search)).withSelfRel());
        } else {
            resources.add(linkTo(methodOn(ParticipantController.class).getAllForUser(user, page, filter, search)).withSelfRel());
        }
        return ResponseEntity.ok(resources);
    }

    @RestResource
    @RequestMapping(path = "/trash", method = RequestMethod.GET)
    public ResponseEntity<?> fromTrash(Principal user, Pageable page, @Param("filter") Optional<String> filter,
                                       @Param("search") Optional<String> search) {
        return returnResult(user, page, filter, true, false, search);
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "/")
    public ResponseEntity<?> getAllForUser(Principal user, Pageable page, @Param("filter") Optional<String> filter,
                                           @Param("search") Optional<String> search) {
        return returnResult(user, page, filter, false, false, search);
    }

    @Transactional(readOnly = true)
    @GetMapping(path = "/pending")
    public ResponseEntity<?> getPendingForUser(Principal user, Pageable page, @Param("filter") Optional<String> filter,
                                               @Param("search") Optional<String> search) {
        return returnResult(user, page, filter, false, true, search);
    }

    private PagedResources<Resource<Participant>> getPagedResourcesFromPage(Page<Participant> participants) {
        List<Resource<Participant>> participantCollection =
                participants.getContent()
                        .stream()
                        .map(participantResourceAssembler::toResource)
                        .collect(Collectors.toList());
        return new PagedResources<>(
                participantCollection,
                new PageMetadata(participants.getSize(), participants.getNumber(), participants.getTotalElements())
        );
    }

    @PostMapping(path = "/save")
    public @ResponseBody
    Participant add(@RequestBody NewParticipantDetails newParticipant,
                    @RequestParam(name = "participantId", required = false) Long participantId,
                    Principal user) {
        logParticipantEntry(newParticipant);
        // find event name and date from given event information, names are supposed
        // to be unique and of similar format
        Participant participant = makeParticipantWithRequiredFields(newParticipant, participantId, user);
        //
        String roleName = newParticipant.event.getRoleName();
        if (roleName == null) {
            Optional<Event> ev = eventRepository.findById(newParticipant.event.getId());
            if (!ev.isPresent()) {
                throw new InvalidResources();
            }
            roleName = ev.get().getRoleName();
        }
        participant.setRoleName(roleName)
                .setRegion(getRegionFromAuthority(getAuthorities(user)));
        // update approval status
        participant.setApprovalStatus(
                determineApprovalStatus(
                        participant.getRegion(), participant.getApprovalStatus()
                ));
        /*
        Designation can be created on the fly, so we check if the Designation
        exist in the database or not. Create if it does not exists
        */
        participant.setDesignation(getDesignation(newParticipant));
        // division, districts are fetched from location server, so only ID is
        // saved, we link them in JS code through API calls
        partyRepository.findById(newParticipant.participantPartyId).ifPresent(party -> {
            participant.setParty(party)
                    .setOrganization(
                            getOrganization(newParticipant, party)
                    );
        });
        // Organization can be created as same as Designation
        participant.setWard(newParticipant.participantWard)
                .setParty(participant.getOrganization().getParty())
                .setInstituteName(newParticipant.participantWhichCommittee);
        thanaRepository.findById(newParticipant.participantThana).ifPresent(participant::setThana);
        unionRepository.findById(newParticipant.participantUnion).ifPresent(participant::setUnion);
        // if Participant is non-party, no need to go through rest of the process
        if (participant.getOrganization().getParty().getName().equals("NonParty")) {
            participantRepository.save(participant);
            return participant;
        }
        // Political Party dependant data
        upazilaRepository.findById(newParticipant.participantUpazila).ifPresent(participant::setUpazila);
        participant.setCommittee(getCommittee(newParticipant));
        if (newParticipant.whichAdministration != null) {
            if (newParticipant.whichAdministration.equals("Municipality")) {
                municipalityRepository.findById(newParticipant.participantMunicipality).ifPresent(participant::setMunicipality);
                participant.setCitycorporation(null);
            } else {
                citycorporationRepository.findById(newParticipant.participantCityCorporation).ifPresent(participant::setCitycorporation);
                participant.setMunicipality(null);
            }
        }
        participantRepository.save(participant);
        return participant;
    }

    private Designation getDesignation(NewParticipantDetails newParticipant) {
        String designationCleanedUp = StringUtils.capitalize(newParticipant.participantDesignation.trim().replaceAll("( )+", " "));
        Designation designation = designationRepository.findByNameIgnoreCase(designationCleanedUp);
        if (designation == null) {
            designation = new Designation(designationCleanedUp);
            designationRepository.save(designation);
        }
        return designation;
    }

    private Committee getCommittee(NewParticipantDetails newParticipant) {
        Committee committee = committeeRepository.findByName(newParticipant.participantCommittee);
        if (committee == null) {
            committee = new Committee();
            committee.setName(newParticipant.participantCommittee);
            committee.setExtraDetails(false);
            committeeRepository.save(committee);
        }
        return committee;
    }

    private Organization getOrganization(NewParticipantDetails newParticipant, Party party) {
        Organization org = organizationRepository.findByNameAndParty(
                newParticipant.participantOrganization,
                party);
        if (org == null) {
            org = new Organization();
            org.setName(newParticipant.participantOrganization);
            org.setParty(party);
            organizationRepository.save(org);
        }
        return org;
    }

    private Participant makeParticipantWithRequiredFields(NewParticipantDetails newParticipant, Long participantId, Principal user) {
        Participant participant = new Participant();
        int approvalStatus = 1;
        // we want to skip approval status depending on user role
        //Set<String> authorities = getAuthorities(user);
        participant.setApprovalStatus(approvalStatus);
        if (participantId != null) { // are we editing
            Optional<Participant> p = participantRepository.findById(participantId);
            if (p.isPresent()) {
                participant = p.get();
            }
            approvalStatus = participant.getApprovalStatus();
        } else {
            // TODO we need to log all the changes
            participant.setUserName(user.getName());
        }
        if (participantId != null && approvalStatus <= 2) {
            participant.setApprovalStatus(2);
        } else {
            participant.setApprovalStatus(1);
        }
        Event event = eventRepository.findById(newParticipant.event.getId())
                .orElse(newParticipant.event);
        participant.setPhone(newParticipant.participantPhone)
                .setEvent(event)
                .setName(newParticipant.participantName)
                .setAge(newParticipant.participantAge)
                .setGender(newParticipant.participantGender)
                .setEmail(newParticipant.participantEmail)
                .setPhone(newParticipant.participantPhone);
        divisionRepository.findById(newParticipant.participantDivision).ifPresent(participant::setDivision);
        districtRepository.findById(newParticipant.participantDistrict).ifPresent(participant::setDistrict);
        return participant;
    }

    protected int determineApprovalStatus(String roleName, int currentApprovalStatus) {
        // check
        // determineApprovalStatus(user, participant.);
        List<SkipCondition> shouldBeOneSkipCondition = skipConditionRepository.findByForRoleAndSkipLevel(roleName, currentApprovalStatus);
        if (shouldBeOneSkipCondition.isEmpty()) {
            return currentApprovalStatus;
        }
        return shouldBeOneSkipCondition.get(0).getToLevel();
    }

    private void logParticipantEntry(NewParticipantDetails newParticipant) {
        ObjectMapper mapper = new ObjectMapper();
        //Object to JSON in String
        try {
            String jsonInString = mapper.writeValueAsString(newParticipant);
            Participantlog participantLog = new Participantlog();
            participantLog.setParticipantData(jsonInString);
            participantlogRepository.save(participantLog);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Transactional(readOnly = true)
    @RequestMapping(value = "/report")
    public @ResponseBody
    List<?> report(Principal user, @Param("month") Long month, HttpServletResponse response) {
        JPAQuery<?> query = new JPAQuery<Void>(em);
        BooleanExpression filterByDateRange = createDateRangeFilter(month);
        // select p.name, gender, role_name, count(*) from pdb.participants pt
        // join pdb.parties p on pt.party_id = p.id group by p.name, pt.role_name,
        // pt.gender order by role_name, p.name, gender
        JPAQuery<Tuple> tupleJPAQuery = query.from(qParticipant)
                .select(qParticipant.roleName, qParticipant.gender, qParticipant.party.name, qParticipant.count())
                .where(filterByDateRange)
                .groupBy(qParticipant.roleName, qParticipant.gender, qParticipant.party.name);
        getFinalJPAQuery(tupleJPAQuery, user);
        List<Tuple> fetch = tupleJPAQuery.fetch();
        return _toJson(fetch, false);
    }

    @Transactional(readOnly = true)
    @RequestMapping(value = "/teamReport")
    public @ResponseBody
    List<?> teamReport(Principal user, @Param("month") Long month, HttpServletResponse response) {
        JPAQuery<?> query = new JPAQuery<Void>(em);
        BooleanExpression filterByDateRange = createDateRangeFilter(month);
        // select
        // p.name, gender, role_name, ev.event_name, count(*)
        // from pdb.participants pt
        // join pdb.parties p on pt.party_id = p.id
        // join pdb.events ev on pt.event_id = ev.id
        // group by p.name, pt.role_name, pt.gender, event_name
        // order by role_name, p.name, gender, event_name
        JPAQuery<Tuple> tupleJPAQuery = query.from(qParticipant)
                .select(qParticipant.event.eventName, qParticipant.roleName, qParticipant.gender, qParticipant.party.name, qParticipant.count())
                .where(filterByDateRange)
                .groupBy(qParticipant.roleName, qParticipant.event.eventName, qParticipant.gender, qParticipant.party.name);
        tupleJPAQuery.orderBy(
                qParticipant.event.eventName.asc(),
                qParticipant.gender.asc()
        );
        getFinalJPAQuery(tupleJPAQuery, user);
        List<Tuple> fetch = tupleJPAQuery.fetch();
        return _toJson(fetch, true);
    }

    private void getFinalJPAQuery(JPAQuery<Tuple> tupleJPAQuery, Principal user) {
        Set<String> authorities = getAuthorities(user);
        BooleanExpression userEqualsTo = qParticipant.userName.eq(user.getName());
        if (UserTypeDetect.findUserType(authorities).getClass() != TeamLeaderUser.class) {
            String userRole = TeamLeaderUser.findTeamRole(authorities);
            if (userRole == null) {
                // if user role is not mentioned, there's something not right,
                // return only user based result
                tupleJPAQuery.where(userEqualsTo);
            } else {
                BooleanExpression ifBelongsToTeam = qParticipant.roleName.eq(userRole);
                tupleJPAQuery.where(ifBelongsToTeam);
            }
        } else if (UserTypeDetect.findUserType(authorities).getClass() != ManagerUser.class) {
            tupleJPAQuery.where(userEqualsTo);
        }
    }

    private BooleanExpression createDateRangeFilter(Long month) {
        LocalDate sd = Instant.ofEpochMilli(month)
                .atZone(ZoneId.systemDefault())
                .toLocalDate();
        return qParticipant.event.eventDate.between(sd, sd.plusMonths(1));
    }


    private List<ObjectNode> _toJson(List<Tuple> results, boolean withEvent) {
        List<ObjectNode> json = new ArrayList<>();
        ObjectMapper mapper = new ObjectMapper();
        for (Tuple t : results) {
            ObjectNode one = mapper.createObjectNode();
            if (!withEvent) {
                one.put("roleName", t.get(qParticipant.roleName));
            } else {
                one.put("roleName", t.get(qParticipant.roleName));
                one.put("eventName", t.get(qParticipant.event.eventName));
            }
            one.put("gender", String.valueOf(t.get(qParticipant.gender)));
            one.put("party.name", t.get(qParticipant.party.name));
            if (!withEvent) {
                one.put("count", t.get(3, Long.class));
            } else {
                one.put("count", t.get(4, Long.class));
            }
            json.add(one);
        }
        return json;
    }

    @PostMapping(path = "/move_to_event")
    public @ResponseBody
    Event moveToEvent(
            @Param("src_event_id") Long src_event_id,
            @Param("dest_event_id") Long dest_event_id) {
        Event event = eventRepository.findById(src_event_id).orElse(null);
        Event existingEvent = eventRepository.findById(dest_event_id).orElse(null);
        // both must exists to be move to
        if (event == null || existingEvent == null) {
            return null;
        }
        // find the participants belonging to event we are renaming
        Iterable<Participant> participants = participantRepository.findByEvent(event);
        participants.forEach(participant -> {
            participant.setEvent(existingEvent);
            participantRepository.save(participant);
        });
        return existingEvent;
    }

}
