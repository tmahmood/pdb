package org.di.participantdb.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.di.participantdb.models.Event;
import org.di.participantdb.repositories.EventRepository;
import java.util.Date;
import java.util.HashMap;

import lombok.Data;


@CrossOrigin
@Controller    // This means that this class is a Controller
@RequestMapping(path="/api/events")
public class EventController {
    EventRepository eventRepository;


    @GetMapping(path = "/deleteUnused")
    public HashMap<String, String> deleteUnusedEvents() {
        eventRepository.deleteUnusedEvents();
        HashMap<String, String> vals = new HashMap<>();
        vals.put("status", "Deleted");
        return vals;
    }

    @Autowired
    public EventController(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }
}
