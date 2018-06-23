package org.di.participantdb.controllers;

import java.security.Principal;
import java.util.HashMap;
import java.util.Set;

import lombok.Data;

import org.codehaus.groovy.runtime.powerassert.SourceText;
import org.di.participantdb.models.*;
import org.di.participantdb.models.Participant;
import org.di.participantdb.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.config.PlaceholderConfigurerSupport;
import org.springframework.data.rest.webmvc.RepositoryRestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;

@Data
class ApprovalLogEntry {
    long id;
    HashMap<String, String> rejected;
}


@RepositoryRestController
@RequestMapping(path="/approvals")
public class ApprovalController {

    private final ParticipantRepository participantRepository;
    private final ApprovalRepository approvalRepository;


    private Long saveApproval(boolean status, Long participantId, String note, String fieldName, Principal user) {
        try {
            Participant p = participantRepository.findById(participantId);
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

    // we receive HashMap of participants with rejected fields. If no rejected
    // fields, it means we can consider the participante as approved. Validate if
    // current user is allowed to make this change, detect it's level and update
    // accordingly.
    // 0 - Rejected
    // 1 - New
    // 2 - Revised
    // 3 - Team
    // 4 - Final
    @PostMapping(path="/update")
    public @ResponseBody HashMap<Long, String> updateApprovals(Principal user, @RequestBody HashMap<Long, ApprovalLogEntry> approvals) {
        HashMap<Long, String> approvalIds = new HashMap<>();
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        // go through all the approvals
        approvals.forEach((participantId, fields) -> {
            // delete previous entries
            Participant participant = participantRepository.findById(participantId);
            approvalRepository.deletePreviousRejectedFields(participant);
            System.out.println(fields.rejected.size());
            if (fields.rejected.size() != 0) {
                // go through rejected fields
                fields.rejected.forEach((fieldName, note) -> {
                    Long l = saveApproval(!(fields.rejected.size() > 0), participantId, note, fieldName, user);
                    if (l < 0) {
                        approvalIds.put(participantId, "Failed");
                    } else {
                        approvalIds.put(participantId, l.toString());
                    }
                });
            }
        });
        return approvalIds;
    }

    private HashMap<Long, String> approveParticipant(Set<String> authorities, Long participantId, Participant participant) {
        HashMap<Long, String> approvalIds = new HashMap<>();
        // is it being approved by team? or research. If participant role
        // and current user's role are same we can consider it's team level
        // approval. Only managers can approve to final, otherwise we
        // consider it as a problem
        boolean save = true;
        if (authorities.contains(participant.getRoleName()) && participant.getApprovalStatus() <= 3) {
            participant.setApprovalStatus(3);
        } else if(authorities.contains("ROLE_MANAGER")) {
            participant.setApprovalStatus(4);
        } else {
            // user do not have permission to make change, Set it as error
            approvalIds.put(-1l, "Error");
            save = false;
        }
        if(save) {
            participantRepository.save(participant);
            approvalIds.put(participantId, "approved");
        }
        return approvalIds;
    }

    @Autowired
    public ApprovalController(ParticipantRepository participantRepository, ApprovalRepository approvalRepository) {
        this.participantRepository = participantRepository;
        this.approvalRepository = approvalRepository;
    }
}
