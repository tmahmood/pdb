package org.di.participantdb.models;

import org.springframework.data.rest.core.config.Projection;

@Projection(
        types = {Party.class},
        name = "partyName"
)
public interface PartyProjection {
    String getName();
}
