package org.di.participantdb.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RequestBody;
import javax.servlet.http.HttpServletResponse;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import java.util.List;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import org.di.participantdb.Location;

class CityCorp {
    String name;
    long id;

    public CityCorp(String name, long id) {
        this.name = name;
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }
    
    public String getName() {
        return name;
    }

    public void setId(long id) {
        this.id = id;
    }
    
    public long getId() {
        return id;
    }
}

class DivisionWithCityCorps {
    long id;
    List<CityCorp> citycorporations;

     

    public void setId(long id) {
        this.id = id;
    }
    
    public long getId() {
        return id;
    }

    public void setCitycorporations(List<CityCorp> citycorporations) {
        this.citycorporations = citycorporations;
    }
    
    public List<CityCorp> getCitycorporations() {
        return citycorporations;
    }

    public DivisionWithCityCorps(long id, List<CityCorp> citycorporations) {
        this.id = id;
        this.citycorporations = citycorporations;
    }
}

@Controller    // This means that this class is a Controller
@RequestMapping(path="/api/citycorporations")
public class CitycorporationController {

    CitycorporationRepository citycorporationRepository;
    DivisionRepository divisionRepository;

    @Autowired
    public CitycorporationController(CitycorporationRepository citycorporationRepository, DivisionRepository divisionRepository) {
        this.citycorporationRepository = citycorporationRepository;
        this.divisionRepository = divisionRepository;
    }

    @CrossOrigin
    @GetMapping(path="/withdivision")
    public @ResponseBody HashMap<String, DivisionWithCityCorps> getCityCorporations() {
        List<Division> divisions = divisionRepository.findAll();
        HashMap<String, DivisionWithCityCorps> resulthm = new HashMap<String, DivisionWithCityCorps>();
        for (Division d: divisions) {
            List<Citycorporation> ccs = d.getCitycorporations();
            List<CityCorp> ccStr = new ArrayList<CityCorp>();
            for (Citycorporation cc : ccs) {
                ccStr.add(new CityCorp(cc.getName(), cc.getId()));
            }
            DivisionWithCityCorps dv = new DivisionWithCityCorps(d.getId(), ccStr);
            resulthm.put(d.getName(), dv);
        }
        return resulthm;
    }
}

