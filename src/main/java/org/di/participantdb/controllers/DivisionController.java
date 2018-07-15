package org.di.participantdb.controllers;
import org.di.participantdb.Location;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;



class DivisionDistrict {
    
    private String division;
    private HashMap<String, List<String>> districts;
    
    public void setDivision(String division) {
        this.division = division;
    }
    
    public String getDivision() {
        return division;
    }

    public void setDistricts(HashMap<String, List<String>> districts) {
        this.districts = districts;
    }
    
    public HashMap<String, List<String>> getDistricts() {
        return districts;
    }
}

class DivisionWithNewCityCorps {
    
    private String name;
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getName() {
        return name;
    }

    
    private List<String> cityCorps;
    
    public void setCityCorps(List<String> cityCorps) {
        this.cityCorps = cityCorps;
    }
    
    public List<String> getCityCorps() {
        return cityCorps;
    }
}


@RestController
@RequestMapping(path="/api/divisions")
public class DivisionController {

    DivisionRepository divisionRepository;
    DistrictRepository districtRepository;
    UpazilaRepository upazilaRepository;
    CitycorporationRepository citycorporationRepository;

    @CrossOrigin
    @PostMapping(path="/addCityCorporations")
    public @ResponseBody List<Citycorporation> addCityCorps(@RequestBody List<DivisionWithNewCityCorps> allData) {
        List<Citycorporation> ccorps = new ArrayList<Citycorporation>();
        for (DivisionWithNewCityCorps dwcc : allData) {
            Division d = divisionRepository.findByName(dwcc.getName());
            List<String> Ccorps = dwcc.getCityCorps();
            for (String ccName : Ccorps) {
                Citycorporation c = citycorporationRepository.findByNameAndDivisionId(ccName, d.getId());
                if (c != null) {
                    continue;
                }
                c = new Citycorporation(ccName, d);
                citycorporationRepository.save(c);
                ccorps.add(c);
            }
        }
        return ccorps;
    }

    @PostMapping(path="/addWithDistricts")
    public @ResponseBody List<Division> add(@RequestBody List<DivisionDistrict> allData) {
        List<Division> divisions = new ArrayList<Division>();
        for (DivisionDistrict data : allData) {
            Division division = new Division();
            division.setName(data.getDivision());
            divisionRepository.save(division);
            HashMap<String, List<String>> districts = data.getDistricts();
            districts.forEach((k, v) -> {
                    District d = new District();
                    d.setName(k);
                    d.setDivision(division);
                    districtRepository.save(d);
                    for (String up : v) {
                        Upazila u = new Upazila();
                        u.setName(up);
                        u.setDistrict(d);
                        upazilaRepository.save(u);
                    }
                });
            divisions.add(division);
        }
        return divisions;
    }

    @CrossOrigin
    @GetMapping(path="/all")
    public @ResponseBody List<Location> getAllDivision() {
        List<Division> divisions = divisionRepository.findAll();
        List<Location> locations = new ArrayList<Location>();
        for (Division division : divisions) {
            locations.add(division.toLocation());
        }
        return locations;
    }

    @Autowired
    public DivisionController(DivisionRepository divisionRepository,
            UpazilaRepository upazilaRepository,
            DistrictRepository districtRepository,
            CitycorporationRepository citycorporationRepository) {
        this.divisionRepository = divisionRepository;
        this.districtRepository = districtRepository;
        this.upazilaRepository = upazilaRepository;
        this.citycorporationRepository = citycorporationRepository;
    }
}
