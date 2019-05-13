package org.di.participantdb.models;

import org.springframework.data.rest.core.config.Projection;

@Projection(
        name = "districtDetails",
        types = {District.class}
)

public interface DistrictProjection {
    String getName();
}
