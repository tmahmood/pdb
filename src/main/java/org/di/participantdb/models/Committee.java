package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonProperty;

import javax.persistence.*;
import java.io.Serializable;
import java.util.Date;

import static javax.persistence.GenerationType.AUTO;


@Entity
@Table(name="committees")
public class Committee implements Serializable {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "committee_generator")
    @SequenceGenerator(name="committee_generator", sequenceName = "committee_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)

    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    @JsonProperty("name")
    @Column(unique=true)
    String name;

    @Column(name="extra_details")
    boolean extraDetails;



    public long getId() {
        return id;
    }

    public Date getDateUpdated() {
        return dateUpdated;
    }

    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public boolean getExtraDetails() {
        return extraDetails;
    }

    public void setExtraDetails(boolean extraDetails) {
        this.extraDetails = extraDetails;
    }

    // @OneToMany(mappedBy="committee", targetEntity=Participant.class, cascade=CascadeType.ALL)
    // private List<Participant> participants;

    // public List<Participant> getParticipants() {
    //     return participants;
    // }

    // public void setParticipants(List<Participant> participants) {
    //     this.participants = participants;
    // }
}
