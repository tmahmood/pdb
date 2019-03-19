package org.di.participantdb.formats;

import com.fasterxml.jackson.annotation.*;
import org.di.participantdb.models.*;

import java.util.Date;

@JsonPropertyOrder ({
        "Id",
        "Event",
        "Event Date",
        "Name",
        "Designation",
        "Party",
        "Organization",
        "Committee",
        "Division",
        "District",
        "City Corporation/Municipality",
        "Thana/Upazila", "Institute Name",
        "Union/Ward",
        "Age", "Gender", "Phone", "Email"
})
@JsonAutoDetect(getterVisibility = JsonAutoDetect.Visibility.NONE)
public abstract class ParticipantMixin {

    @JsonIgnore boolean deleted;

    @JsonProperty("Id")
    abstract Long getId();
    @JsonProperty("Event") abstract String getEventName();
    @JsonProperty("Event Date")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "GMT+6")
    abstract Date getEventDate();
    @JsonProperty("Name") abstract String getName();
    @JsonProperty("Designation") abstract String getDesignationName();
    @JsonProperty("Party") abstract String getPartyName();
    @JsonProperty("Organization") abstract String getOrganizationName();

    @JsonProperty("Committee")
    abstract String getCommitteeWithCommitteeIfMissing();
    @JsonProperty("Division") abstract String getDivisionName();
    @JsonProperty("District") abstract String getDistrictName();

    @JsonProperty("Thana/Upazila")
    abstract String getThanaSlashUpazila();

    @JsonProperty("Union/Ward")
    abstract String getUnionSlashWard();

    // @JsonProperty("Upazila") abstract String getUpazilaName();
    // @JsonProperty("Thana") abstract String getThanaName();
    // @JsonProperty("Union") abstract String getUnionName();
    @JsonProperty("City Corporation/Municipality")
    abstract String getCitycorporationSlashMunicipality();

    //@JsonProperty("City Corporation") abstract String getCitycorporationName();
    //@JsonProperty("Municipality") abstract String getMunicipalityName();
    @JsonProperty("Age") abstract int getAge();
    @JsonProperty("Gender") abstract String getGender();

    @JsonProperty("Phone")
    abstract String getPhoneWithBDCode();
    @JsonProperty("Email") abstract String getEmail();
    @JsonProperty("Institute Name") abstract String getInstituteName();
    // @JsonProperty("Ward") abstract String getWard();
}
