package org.di.participantdb.assembler;

import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.hateoas.RepresentationModel;

import java.time.LocalDate;

@EqualsAndHashCode(callSuper = true)
@Data
public class EventResource extends RepresentationModel {
    String eventName;
    LocalDate eventDate;
    LocalDate eventEndDate;
    String eventNameLower;
    String roleName;
}
