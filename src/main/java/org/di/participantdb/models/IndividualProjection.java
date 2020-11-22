package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.rest.core.config.Projection;

import java.util.Date;

@Projection(
        name = "individualDetails",
        types = {Individual.class}
)
public interface IndividualProjection {
    Long getId();
    String getName();
    Designation getDesignation();
    Party getParty();
    Organization getOrganization();

    Committee getCommittee();
    Division getDivision();
    District getDistrict();
    Upazila getUpazila();
    Thana getThana();
    Union getUnion();
    String getWard();
    Citycorporation getCitycorporation();
    Municipality getMunicipality();

    int getAge();
    String getGender();

    String getPhone();
    String getEmail();
    String getInstituteName();

    String getNote();
    int getRating();
}
