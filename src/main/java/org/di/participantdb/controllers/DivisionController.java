package org.di.participantdb.controllers;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(path="/api/divisions")
public class DivisionController {

    final
    DivisionRepository divisionRepository;

    @Autowired
    public DivisionController(DivisionRepository divisionRepository) {
        this.divisionRepository = divisionRepository;
    }

    @CrossOrigin
    @GetMapping(path="/nestedLocations")
    public @ResponseBody List<Division> getNestedLocations() {
        return divisionRepository.findAll();
    }

}
