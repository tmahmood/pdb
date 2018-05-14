package org.di.participantdb.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RequestBody;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import java.util.Date;
import java.util.List;
import java.util.HashMap;
import java.util.ArrayList;
import lombok.Data;


@Data
class PartyOrgs {
    String name;
    List<String> organizations;
}

@Data
class RetPartyOrgs {
    long id;
    HashMap<String, Long>organizations;
}


/// grrr
@Controller    // This means that this class is a Controller
@RequestMapping(path="/api/parties")
public class PartyController {
    private PartyRepository partyRepository;
    private OrganizationRepository organizationRepository;


    @PostMapping(path="/addWithOrgs")
    public @ResponseBody List<Party> add(@RequestBody List<PartyOrgs> allData) {
        List<Party> parties = new ArrayList<Party>();
        for (PartyOrgs newOrg : allData) {
            Party party = partyRepository.findByName(newOrg.getName());
            if (party == null) {
                party = new Party();
                party.setName(newOrg.getName());
                partyRepository.save(party);
            }
            System.out.println(newOrg.getOrganizations());
            for (String orgName : newOrg.getOrganizations()) {
                Organization org = organizationRepository.findByNameAndParty(orgName, party);
                if (org == null) {
                    org = new Organization();
                    org.setName(orgName);
                    org.setParty(party);
                    organizationRepository.save(org);
                }
            }
            parties.add(party);
        }
        return parties;
    }

    @CrossOrigin
    @GetMapping(path="/withOrgs")
    public @ResponseBody HashMap<String, List<String>> getOrganizations() {
        HashMap<String, List<String>> result = new HashMap<String, List<String>>();
        List<Organization> organizations = organizationRepository.findAll();
        for (Organization org : organizations) {
            String partyName = org.getParty().getName();
            if (!result.containsKey(partyName)) {
                result.put(partyName, new ArrayList<String>());
            }
            List<String> ar = result.get(partyName);
            ar.add(org.getName());
        }
        return result;
    }


    @Autowired
    public PartyController(PartyRepository partyRepository, OrganizationRepository organizationRepository) {
        this.partyRepository = partyRepository;
        this.organizationRepository = organizationRepository;
    }


}

