package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonFormat;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.rest.core.config.Projection;

import java.time.LocalDate;
import java.util.Date;

@Projection(
        name = "eventDetails",
        types = {Event.class}
)
public interface EventDetailsProjection {
    Long getId();

    @Value("#{target.eventName + (target.district != null ?  '_' + target.district.name : '') + (target.party != null ? '_' + target.party.name : '') + (target.endNote != null ? '_' + target.endNote : '')}")
    String getEventFullName();

    PartyProjection getParty();

    DistrictProjection getDistrict();

    @Value("#{(target.party != null ? target.party.name : '')}")
    String getPartyName();

    @Value("#{(target.district != null ? target.district.name : '')}")
    String getDistrictName();

    String getEndNote();

    LocalDate getEventDate();

    LocalDate getEventEndDate();

    @Value("#{target.eventDate != null ? target.eventDate.toString() : ''}")
    String getEventDateString();

    @Value("#{target.eventEndDate != null ? target.eventEndDate.toString() : ''}")
    String getEventEndDateString();

    String getOrganizer();

    String getRegion();

    String getRoleName();


}
