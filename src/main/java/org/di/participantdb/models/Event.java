package org.di.participantdb.models;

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


@Entity
@Table(name="events", uniqueConstraints={@UniqueConstraint(columnNames = {"event_name" , "event_date"})})
public class Event implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "GEN_EVENT")
    @SequenceGenerator(name = "GEN_EVENT", sequenceName = "event_seq", allocationSize=1)
    @Column(name = "id", insertable=false, updatable = false)
    private long id;

    public Event(String eventName, Date eventDate) {
        this.eventName = eventName;
        this.eventDate = eventDate;
    }

    @Column(name="date_updated", insertable = false, updatable = true, columnDefinition="TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    @Column(name="date_created", insertable = false, updatable = false, columnDefinition="TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateCreated;

    @Column(name="event_name")
    String eventName;

    @Column(name="event_date")
    Date eventDate;

    public Event() {
    }

    public long getId() {
        return id;
    }

    public Date getDateUpdated() {
        return dateUpdated;
    }

    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }

    public String getEventName() {
        return eventName;
    }

    public void setEventName(String eventName) {
        this.eventName = eventName;
    }

    public Date getEventDate() {
        return eventDate;
    }

    public void setEventDate(Date eventDate) {
        this.eventDate = eventDate;
    }

    // @OneToMany(mappedBy="event", targetEntity=Participant.class, cascade=CascadeType.ALL)
    // private List<Participant> participants;

    // public List<Participant> getParticipants() {
    //     return participants;
    // }

    // public void setParticipants(List<Participant> participants) {
    //     this.participants = participants;
    // }
}
