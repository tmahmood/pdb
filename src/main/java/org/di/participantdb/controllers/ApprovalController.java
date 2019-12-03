package org.di.participantdb.controllers;

import java.security.Principal;
import java.util.*;

import com.querydsl.core.types.dsl.BooleanExpression;
import lombok.Data;

import org.di.participantdb.models.*;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.QApproval;
import org.di.participantdb.repositories.*;
import org.di.participantdb.services.ParticipantLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.rest.webmvc.RepositoryRestController;
import org.springframework.hateoas.EntityModel;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.linkTo;
import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.methodOn;

@Data
class ApprovalLogEntry {
    long id;
    HashMap<String, String> rejected;
}


@RepositoryRestController
@RequestMapping(path="/api/approvals")
class ApprovalController {

    private final ParticipantRepository participantRepository;
    private final ApprovalRepository approvalRepository;
    private ParticipantLogService participantLogService;

    @GetMapping(path="/")
    public ResponseEntity<?> getForCurrentUser(Principal user) {
        QApproval qApproval = QApproval.approval;
        BooleanExpression approvalStatusForUserEntries = qApproval.participant.userName.eq(user.getName());
        Iterable<Approval> approvalNotes = approvalRepository.findAll(approvalStatusForUserEntries);
        EntityModel<?> resources = new EntityModel<>(approvalNotes);
        resources.add(linkTo(methodOn(ApprovalController.class).getForCurrentUser(user)).withSelfRel());
        return ResponseEntity.ok(resources);
    }

    // we receive HashMap of participants with rejected fields. If no rejected
    // fields, it means we can consider the participante as approved. Validate if
    // current user is allowed to make this change, detect it's level and update
    // accordingly.
    // 0 - Rejected
    // 1 - New
    // 2 - Revised
    // 3 - Team
    // 4 - Final
    // 
    @PostMapping(path="/update")
    public @ResponseBody HashMap<Long, String> updateApprovals(Principal user, @RequestBody HashMap<Long, ApprovalLogEntry> approvals) {
        HashMap<Long, String> approvalIds = new HashMap<>();
        // go through all the approvals
        approvals.forEach((participantId, fields) -> {
            // delete previous entries
            participantRepository.findById(participantId).ifPresent(participant -> {
                        approvalRepository.deletePreviousRejectedFields(participant);
                        if (fields.rejected.size() != 0) {
                            // go through rejected fields
                            fields.rejected.forEach((fieldName, note) -> {
                                Long l = saveApproval(!(fields.rejected.size() > 0), participant, note, fieldName, user);
                                if (l < 0) {
                                    approvalIds.put(participantId, "Failed");
                                } else {
                                    approvalIds.put(participantId, l.toString());
                                }
                            });
                        }
                    }
            );
        });
        return approvalIds;
    }

    @Autowired
    public ApprovalController(ParticipantRepository participantRepository, ApprovalRepository approvalRepository, ParticipantLogService participantLogService) {
        this.participantRepository = participantRepository;
        this.approvalRepository = approvalRepository;
        this.participantLogService = participantLogService;
    }

    private Long saveApproval(boolean status, Participant p, String note, String fieldName, Principal user) {
        participantLogService.log(null, user, "REJECTED", p.getId());
        try {
            Approval approval = new Approval(user.getName(), note, fieldName, p);
            approvalRepository.save(approval);
            if (status) {
                p.setApprovalStatus(approval.getApprovalStatus());
            } else {
                p.setApprovalStatus(0);
            }
            participantRepository.save(p);
            return approval.getId();
        } catch(Exception e){
            e.printStackTrace();
            return -1L;
        }
    }
}
