package org.di.participantdb.services;

import lombok.Data;
import org.di.participantdb.assembler.EventResourceAssembler;
import org.di.participantdb.models.Event;
import org.di.participantdb.repositories.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Data
class EventNameChange {
    public String eventName;
}

@Component
public class EventService {

    private final EventResourceAssembler eventResourceAssembler;
    private final EventRepository eventRepository;

    @Autowired
    public EventService(EventResourceAssembler eventResourceAssembler, EventRepository eventRepository) {
        this.eventResourceAssembler = eventResourceAssembler;
        this.eventRepository = eventRepository;
    }

    private Event[] getEventToRename(Long id, EventNameChange eventNameChange) {
        Optional<Event> eventToUpdate = eventRepository.findById(id);
        if (!eventToUpdate.isPresent()) {
            return null;
        }
        // set event and prepare event
        Event event = eventToUpdate.get();
        event.setEventName(eventNameChange.eventName).prepare();
        // find if any event with similar name and date exists in db
        Event existingEvent = eventRepository.findByEventNameLowerAndEventDateAndParty(
                event.getEventNameLower(),
                event.getEventDate(),
                event.getParty()
        );
        // return both
        return new Event[]{existingEvent, event};
    }

    private boolean ifBothAreValidEvents(Event[] events) {
        if (events == null) {
            return false;
        }
        if (events[1] == null) {
            return false;
        }
        return events[0] == null;
    }

}
