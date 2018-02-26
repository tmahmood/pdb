package org.di.participantdb.controllers;

import java.security.Principal;
import java.util.HashMap;

import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import org.springframework.data.rest.webmvc.RepositoryRestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.beans.factory.annotation.Autowired;
import lombok.Data;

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


    private Long saveEntry(boolean status, Long pId, String note, String fieldName, Principal user) {
        try {
            Participant p = participantRepository.findById(pId);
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
    public @ResponseBody HashMap<Long, String> updateApprovals(@RequestBody HashMap<Long, ApprovalLogEntry> approvals,
                                                    Principal user) {
        HashMap<Long, String> approvalIds = new HashMap<>();
        approvals.forEach((pid, fields) -> {
            fields.rejected.forEach((fieldName, note) -> {
                Long l = saveEntry(!(fields.rejected.size() > 0), pid, note, fieldName, user);
                if (l < 0) {
                    approvalIds.put(pid, "Failed");
                } else {
                    approvalIds.put(pid, l.toString());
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
