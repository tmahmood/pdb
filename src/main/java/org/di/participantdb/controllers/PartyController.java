package org.di.participantdb.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ResponseBody;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;

import java.util.List;


@Controller    // This means that this class is a Controller
@RequestMapping(path="/api/parties")
public class PartyController {

    private final PartyRepository partyRepository;

    @Autowired
    public PartyController(PartyRepository partyRepository) {
        this.partyRepository = partyRepository;
    }


    @CrossOrigin
    @GetMapping(path="/nestedPartyOrganizations")
    public @ResponseBody List<Party> getNestedLocations() {
        return partyRepository.findAll();
    }
}