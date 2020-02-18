package org.di.participantdb.services;

import org.di.participantdb.models.Individual;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;

@Service
public class IndividualService {
    public Page<Individual> findIndividualsNotInEvent(Long eventId) {
        return null;
    }
}
