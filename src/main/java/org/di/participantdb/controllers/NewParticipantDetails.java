package org.di.participantdb.controllers;

import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.enums.Gender;
import org.di.participantdb.models.Event;

@Accessors(chain = true)
@Data
public class NewParticipantDetails {
    public Event event;
    public String participantName;
    public String participantDesignation;
    public String participantEmail;
    public String participantPhone;
    public Gender participantGender;
    public int participantAge;
    public Long participantPartyId;
    public String participantOrganization;
    public String participantCommittee;
    public String participantWhichCommittee;
    public long participantDivision;
    public long participantDistrict;
    public long participantUpazila;
    public String whichAdministration;
    public long participantMunicipality;
    public long participantCityCorporation;
    public long participantUnion;
    public String participantRoleName;
    public long participantThana;
    public String participantWard;
}
