package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.rest.core.config.Projection;

import javax.persistence.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;


@Projection(
        name = "eventOptionProjection",
        types = {Event.class}
)
public interface EventOptionProjection  {
    Long getId();
    String getEventFullName();
}
