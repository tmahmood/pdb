package org.di.participantdb.services;


import com.fasterxml.jackson.databind.ObjectMapper;
import org.di.participantdb.controllers.NewParticipantDetails;
import org.di.participantdb.models.Event;
import org.di.participantdb.models.Participantlog;
import org.di.participantdb.repositories.EventRepository;
import org.di.participantdb.repositories.ParticipantlogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.Optional;

@Component
public class ParticipantLogService {

    private final ParticipantlogRepository participantlogRepository;
    private EventRepository eventRepository;

    @Autowired
    public ParticipantLogService(ParticipantlogRepository participantlogRepository, EventRepository eventRepository) {
        this.participantlogRepository = participantlogRepository;
        this.eventRepository = eventRepository;
    }

    public void log(NewParticipantDetails newParticipant, Principal user, String action, Long participantId) {
        ObjectMapper mapper = new ObjectMapper();
        if (newParticipant != null) {
            //Object to JSON in String
            newParticipant.event = eventRepository.findById(newParticipant.event.getId()).get();
        }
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
