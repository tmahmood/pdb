package org.di.participantdb.models;

import lombok.Data;
import lombok.experimental.Accessors;

import javax.persistence.*;
import java.util.Date;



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

    public Event() { }

    @Column(name="event_name")
    String eventName;

    @Column(name="event_name_lower")
    String eventNameLower;

    @PrePersist @PreUpdate private void prepare() {
        this.eventName = eventName.trim().replaceAll("( )+", " ");
        this.eventNameLower = eventName.toLowerCase();
    }

    @Column(name="event_date")
    Date eventDate;

    @Column(name = "event_end_date")
    Date eventEndDate;

    @Column(name="role_name")
    private String roleName;

    public Event(String eventName, Date eventDate, String roleName, Date eventEndDate) {
        this.eventName = eventName;
        prepare();
        this.eventDate = eventDate;
        this.eventEndDate = eventEndDate;
        this.roleName = roleName;
    }

}
