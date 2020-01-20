package org.di.participantdb.controllers;

import lombok.Data;
import lombok.experimental.Accessors;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

@Data
@Accessors(chain = true)
public class ParticipantRequestAttributes {
    Optional<String> filter;
    Optional<String> search;

    public static ParticipantRequestAttributes getParticipantReqAttr(Optional<String> filter, Optional<String> search) {
        ParticipantRequestAttributes participantRequestAttributes = new ParticipantRequestAttributes();
        return participantRequestAttributes.setFilter(filter).setSearch(search);
    }
}
