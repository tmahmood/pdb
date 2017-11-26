package org.di.participantdb.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;
import org.di.participantdb.models.Event;
import org.di.participantdb.repositories.EventRepository;
import java.util.Date;
import lombok.Data;


@CrossOrigin
@Controller    // This means that this class is a Controller
@RequestMapping(path="/api/events")
public class EventController {
    EventRepository eventRepository;


    @Autowired
    public EventController(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }
}
