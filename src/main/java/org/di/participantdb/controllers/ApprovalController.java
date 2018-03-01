package org.di.participantdb.controllers;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import org.di.participantdb.models.Participant;

import lombok.Data;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.rest.webmvc.RepositoryRestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Data
class ApprovalLogEntry {
    long id;
    HashMap<String, String> rejected;
}


@RepositoryRestController
@RequestMapping(path="/api/approvals")
public class ApprovalController {

    private final ParticipantRepository participantRepository;
    private final ApprovalRepository approvalRepository;


    private Long saveEntry(boolean status, Long participantId, String note, String fieldName, Principal user) {
        try {
            Participant p = participantRepository.findById(participantId);
            Approval entry = new Approval();
            entry.setUserName(user.getName());
            entry.setNote(note);
            entry.setFieldName(fieldName);
            entry.setApprovalStatus(p.getApprovalStatus() + 1);
            entry.setParticipant(p);
            approvalRepository.save(entry);
            if (status) {
                p.setApprovalStatus(p.getApprovalStatus() + 1);
            } else {
                p.setApprovalStatus(0);
            }
            participantRepository.save(p);
            return entry.getId();
        } catch(Exception e){
            e.printStackTrace();
            return -1l;
        }
    }

    @PostMapping(path="/update")
    public @ResponseBody HashMap<Long, String> updateApprovals(Principal user, @RequestBody HashMap<Long, ApprovalLogEntry> approvals) {
        System.out.println("\n\nTEST\n\n");
        HashMap<Long, String> approvalIds = new HashMap<>();
        // go through all the approvals
        approvals.forEach((participantId, fields) -> {
            // get 
            approvalRepository.deletePreviousRejectedFields(participantRepository.findById(participantId));
            fields.rejected.forEach((fieldName, note) -> {
                Long l = saveEntry(!(fields.rejected.size() > 0), participantId, note, fieldName, user);
                if (l < 0) {
                    approvalIds.put(participantId, "Failed");
                } else {
                    approvalIds.put(participantId, l.toString());
                }
            });
        });
        return approvalIds;
    }

    @Autowired
    public ApprovalController(ParticipantRepository participantRepository,
                                 ApprovalRepository approvalRepository) {
        this.participantRepository = participantRepository;
        this.approvalRepository = approvalRepository;
    }
}
