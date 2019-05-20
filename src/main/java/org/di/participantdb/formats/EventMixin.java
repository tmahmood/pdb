package org.di.participantdb.formats;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import org.di.participantdb.models.DistrictProjection;
import org.di.participantdb.models.PartyProjection;
import org.springframework.beans.factory.annotation.Value;

//import java.time.LocalDate;
import java.time.LocalDate;
import java.util.Date;

@JsonPropertyOrder({
        "id",
        "eventDate",
        "eventEndDate",
        "eventFullName",
        "partyName",
        "districtName",
        "organizer",
        "region",
        "roleName"
})
@JsonAutoDetect(getterVisibility = JsonAutoDetect.Visibility.NONE)
public abstract class EventMixin {

    @JsonProperty("id")
    abstract Long getId();

    @JsonProperty("eventFullName")
    abstract String getEventFullName();

    @JsonProperty("partyName")
    abstract String getPartyName();

    @JsonProperty("districtName")
    abstract String getDistrictName();

    @JsonProperty("endNote")
    abstract String getEndNote();

    @JsonProperty("eventDate")
    abstract String getEventDateString();

    @JsonProperty("eventEndDate")
    abstract String getEventEndDateString();

    @JsonProperty("organizer")
    abstract String getOrganizer();

    @JsonProperty("region")
    abstract String getRegion();

    @JsonProperty("roleName")
    abstract String getRoleName();
}
