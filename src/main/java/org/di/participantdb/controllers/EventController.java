package org.di.participantdb.controllers;

import lombok.Data;
import org.di.participantdb.repositories.ParticipantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.di.participantdb.models.Event;
import org.di.participantdb.repositories.EventRepository;

import java.util.*;

@Data
class EventNameChange {
    public String eventName;
}

@CrossOrigin
@Controller    // This means that this class is a Controller
@RequestMapping(path = "/api/events")
public class EventController {
    private EventRepository eventRepository;
    private ParticipantRepository participantRepository;

    @Autowired
    public EventController(EventRepository eventRepository, ParticipantRepository participantRepository) {
        this.eventRepository = eventRepository;
        this.participantRepository = participantRepository;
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
        Event existingEvent = eventRepository.findByEventNameLowerAndEventDate(
                event.getEventNameLower(),
                event.getEventDate()
        );
        // return both
        return new Event[]{existingEvent, event};
    }

    private boolean possible_to_update(Event[] events) {
        if (events == null) {
            return false;
        }
        if (events[1] == null) {
            return false;
        }
        return events[0] == null;
    }

    @GetMapping(path = "/deleteUnused")
    public HashMap<String, String> deleteUnusedEvents() {
        eventRepository.deleteUnusedEvents();
        HashMap<String, String> vals = new HashMap<>();
        vals.put("status", "Deleted");
        return vals;
    }

    /*
    rename only changes the name of the event, it will not make change if event with same name and date exists
     */
    @PostMapping(path = "/rename/{id}")
    public @ResponseBody
    List<Event> renameEvent(@PathVariable("id") Long id, @RequestBody EventNameChange eventNameChange) {
        Event[] events = getEventToRename(id, eventNameChange);
        if (!possible_to_update(events)) {
            return new ArrayList<>();
        }
        eventRepository.save(events[1]);
        ArrayList<Event> toReturn = new ArrayList<>();
        toReturn.add(events[1]);
        return toReturn;
    }
}
