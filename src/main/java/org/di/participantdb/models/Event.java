package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;
import org.thymeleaf.util.DateUtils;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;


@EqualsAndHashCode(callSuper = true)
@Accessors(chain = true)
@Data
@Entity
@Table(name="events", uniqueConstraints={@UniqueConstraint(columnNames = {"event_name_lower" , "event_date"})})
public class Event extends AuditModel {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO, generator = "GEN_EVENT")
    @SequenceGenerator(name = "GEN_EVENT", sequenceName = "event_seq", allocationSize=1)
    @Column(name = "id", insertable=false, updatable = false)
    private long id;

    @Column(name="event_name")
    String eventName;

    @Column(name="event_name_lower")
    String eventNameLower;

    @OneToMany(mappedBy = "event", targetEntity = Participant.class, cascade = CascadeType.ALL)
    @JsonIgnoreProperties({"event"})
    @JsonProperty("participants")
    List<Participant> participants;

    @Column(name="event_date")
    LocalDate eventDate;

    @Column(name = "event_end_date")
    LocalDate eventEndDate;

    @Column(name="role_name")
    private String roleName;

    @Column(name = "region")
    private String region;

    public Event() {
    }

    public Event(String eventName, LocalDate eventDate, String roleName, LocalDate eventEndDate) {
        this.eventName = eventName;
        this.eventDate = eventDate;
        prepare();
        this.eventEndDate = eventEndDate;
        this.roleName = roleName;
    }

    @PrePersist
    @PreUpdate
    public void prepare() {
        this.eventName = eventName.trim().replaceAll("( )+", " ");
        this.eventNameLower = eventName.toLowerCase();
    }

}
