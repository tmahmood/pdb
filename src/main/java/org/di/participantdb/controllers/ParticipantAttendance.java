package org.di.participantdb.controllers;

import lombok.Data;
import lombok.experimental.Accessors;

@Accessors(chain = true)
@Data
public class ParticipantAttendance {
    String name;
    String phone;
    String partyName;
    String category;
    Long attendance;

}
