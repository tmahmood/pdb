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

    String getEventFullName();

    PartyProjection getParty();

    District getDistrict();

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
