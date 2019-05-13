package org.di.participantdb.models;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.rest.core.config.Projection;

import java.time.LocalDate;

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

    String getEndNote();

    LocalDate getEventDate();

    LocalDate getEventEndDate();

    String getOrganizer();

    String getRegion();

    String getRoleName();


}
