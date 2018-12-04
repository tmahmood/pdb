package org.di.participantdb.controllers;

import lombok.Data;
import org.di.participantdb.assembler.EventResourceAssembler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.hateoas.EntityLinks;
import org.springframework.hateoas.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.di.participantdb.models.Event;
import org.di.participantdb.repositories.EventRepository;

import java.util.*;


@Data
class EventNameChange {
    public String eventName;
}


@ResponseStatus(value = HttpStatus.NOT_FOUND)
class ResourceNotFoundException extends RuntimeException {
}

@ResponseStatus(value = HttpStatus.UNPROCESSABLE_ENTITY)
class InvalidResources extends RuntimeException {
}

@CrossOrigin
@Controller    // This means that this class is a Controller
@RequestMapping(path = "/api/events")
public class EventController {
    private EventRepository eventRepository;
    private EntityLinks entityLinks;
    private EventResourceAssembler eventResourceAssembler;

    @Autowired
    public EventController(EventResourceAssembler eventResourceAssembler, EventRepository eventRepository, EntityLinks entityLinks) {
        this.eventResourceAssembler = eventResourceAssembler;
        this.eventRepository = eventRepository;
        this.entityLinks = entityLinks;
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

    private boolean ifBothAreValidEvents(Event[] events) {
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

    @PostMapping(path = "/findOrCreate")
    public @ResponseBody
    Resource<Event> findOrCreateEvent(@RequestBody Event targetEvent) {
        targetEvent.prepare();
        Event event = eventRepository.findByEventNameLowerAndEventDate(
                targetEvent.getEventNameLower(),
                targetEvent.getEventDate()
        );
        if (event == null) {
            System.out.print(">>");
            System.out.println(targetEvent);
            event = eventRepository.save(targetEvent);
        }
        return eventResourceAssembler.toResource(event);
    }

    /* rename only changes the name of the event, it will not make change if event with same name and date exists */
    @PostMapping(path = "/rename/{id}")
    public @ResponseBody
    Resource<Event> renameEvent(@PathVariable("id") Long id, @RequestBody EventNameChange eventNameChange) {
        Event[] events = getEventToRename(id, eventNameChange);
        if (!ifBothAreValidEvents(events)) {
            throw new InvalidResources();
        }
        eventRepository.save(events[1]);
        return eventResourceAssembler.toResource(events[1]);
    }
}
