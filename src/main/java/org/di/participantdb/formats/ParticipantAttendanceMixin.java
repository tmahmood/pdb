package org.di.participantdb.formats;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

import java.util.Date;

@JsonPropertyOrder({
        "name",
        "phone",
        "party",
        "attendance",
})
@JsonAutoDetect(getterVisibility = JsonAutoDetect.Visibility.NONE)
public abstract class ParticipantAttendanceMixin {
    @JsonProperty("name")
    abstract String getName();

    @JsonProperty("phone")
    abstract String getPhone();

    @JsonProperty("category")
    abstract String getCategory();

    @JsonProperty("party")
    abstract String getPartyName();

    @JsonProperty("attendance")
    abstract long getAttendance();
}

