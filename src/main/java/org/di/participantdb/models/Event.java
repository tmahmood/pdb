package org.di.participantdb.models;

import lombok.Data;
import lombok.experimental.Accessors;

import javax.persistence.Entity;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Column;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import java.io.Serializable;
import java.util.List;
import javax.persistence.ManyToMany;
import javax.persistence.OneToMany;
import javax.persistence.ManyToOne;
import javax.persistence.CascadeType;
import javax.persistence.UniqueConstraint;
import java.util.Date;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;

import static javax.persistence.GenerationType.SEQUENCE;



@Accessors(chain = true)
@Data
@Entity
@Table(name="events", uniqueConstraints={@UniqueConstraint(columnNames = {"event_name" , "event_date"})})
public class Event extends AuditModel {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "GEN_EVENT")
    @SequenceGenerator(name = "GEN_EVENT", sequenceName = "event_seq", allocationSize=1)
    @Column(name = "id", insertable=false, updatable = false)
    private long id;

    public Event() { }

    @Column(name="event_name")
    String eventName;

    @Column(name="event_date")
    Date eventDate;

    @Column(name="role_name")
    private String roleName;

    public Event(String eventName, Date eventDate, String roleName) {
        this.eventName = eventName;
        this.eventDate = eventDate;
        this.roleName = roleName;
    }

}
