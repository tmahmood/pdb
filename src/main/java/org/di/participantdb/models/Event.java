package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import javax.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;


@EqualsAndHashCode(callSuper = true, exclude = {"individuals", "participants"})
@Accessors(chain = true)
@Data
@NamedEntityGraph(
        name = "event-entity-graph-with-district-party",
        attributeNodes = {
                @NamedAttributeNode("district"),
                @NamedAttributeNode("party"),
        }
)
@Entity
@Table(name = "events", uniqueConstraints = {@UniqueConstraint(
        columnNames = {"event_name_lower", "party_id", "event_date", "region", "district_id", "end_note", "organizer"})}
)
public class Event extends AuditModel {

    @Column(name = "event_name")
    String eventName;
    @Column(name = "event_name_lower")
    String eventNameLower;
    @Column(name = "event_date")
    LocalDate eventDate;

    @OneToMany(mappedBy = "event", targetEntity = Participant.class, cascade = CascadeType.ALL)
    @JsonIgnoreProperties({"event"})
    @JsonProperty("participants")
    List<Participant> participants;

    @ManyToMany(
            fetch = FetchType.LAZY,
            targetEntity = Individual.class,
            cascade = CascadeType.MERGE)
    @JoinTable(name = "event_participant",
            joinColumns = @JoinColumn(name = "event_id", referencedColumnName = "id"),
            inverseJoinColumns = @JoinColumn(name = "individual_id", referencedColumnName = "id")
    )

    @JsonIgnoreProperties({"events", "participants"})
    Set<Individual> individuals;

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO, generator = "GEN_EVENT")

    @SequenceGenerator(name = "GEN_EVENT", sequenceName = "event_seq", allocationSize = 1)
    @Column(name = "id", insertable = false, updatable = false)
    private long id;

    @JsonInclude(JsonInclude.Include.NON_NULL)
    @Column(name = "event_end_date")
    LocalDate eventEndDate;
    @Column(name = "role_name")
    private String roleName;

    @Column(name = "region")
    private String region;

    @Column(name = "organizer")
    private String organizer;

    @Column(name = "end_note")
    private String endNote;

    @ManyToOne(fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"events"})
    @JoinColumn(name = "district_id", referencedColumnName = "id")
    private District district;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "party_id", referencedColumnName = "id")
    private Party party;

    @PrePersist
    @PreUpdate
    public void prepare() {
        this.eventName = eventName.trim().replaceAll("( )+", " ");
        this.eventNameLower = eventName.toLowerCase();
        if (eventEndDate == null) {
            eventEndDate = eventDate;
        }
    }

    public String getEventFullName() {
        StringBuilder sb = new StringBuilder(eventName);
        try {
            sb.append("_").append(district.getName()).append("_").append(party.getName());
            if (!organizer.equals("")) {
                sb.append("_").append(organizer);
            }
            if (!endNote.equals("")) {
                sb.append("_").append(endNote);
            }
        } catch (NullPointerException ignored) {
        }
        return sb.toString();
    }

    public String toString() {
        return getEventFullName();
    }
}
