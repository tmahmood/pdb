package org.di.participantdb.services;


import com.fasterxml.jackson.databind.ObjectMapper;
import org.di.participantdb.controllers.NewParticipantDetails;
import org.di.participantdb.models.Participantlog;
import org.di.participantdb.repositories.ParticipantlogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.Optional;

@Component
public class ParticipantLogService {

    private final ParticipantlogRepository participantlogRepository;

    @Autowired
    public ParticipantLogService(ParticipantlogRepository participantlogRepository) {
        this.participantlogRepository = participantlogRepository;
    }

    public void log(NewParticipantDetails newParticipant, Principal user, String action, Long participantId) {
        ObjectMapper mapper = new ObjectMapper();
        //Object to JSON in String
        Participantlog participantLog = new Participantlog();
        try {
            String jsonInString = mapper.writeValueAsString(newParticipant);
            participantLog.setParticipantData(jsonInString);
        } catch (Exception e) {
            e.printStackTrace();
            participantLog.setParticipantData("");
        }
        participantLog
                .setUserName(user.getName())
                .setAction(action)
                .setParticipantId(participantId);
        participantlogRepository.save(participantLog);
    }

    public void log(NewParticipantDetails newParticipant, Principal user, String action) {
        log(newParticipant, user, action, 0L);
    }
}
