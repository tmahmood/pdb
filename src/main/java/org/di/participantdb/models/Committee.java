package org.di.participantdb.models;

import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Column;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import java.util.List;
import javax.persistence.ManyToMany;
import javax.persistence.OneToMany;
import javax.persistence.ManyToOne;
import javax.persistence.CascadeType;
import java.util.Date;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;


@Entity
@Table(name="committees")
public class Committee {

    @Id
    @Column(name = "id", updatable = false, columnDefinition="BIGSERIAL")
    private long id;

    @Column(name="date_updated", insertable = false, updatable = true, columnDefinition="TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    @Column(name="date_created", insertable = false, updatable = false, columnDefinition="TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateCreated;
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
