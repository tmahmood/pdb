package org.di.participantdb.models;

import javax.persistence.Entity;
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
import java.util.Date;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;


@Entity
@Table(name="designations")
public class Designation implements Serializable {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "designation_generator")
    @SequenceGenerator(name="designation_generator", sequenceName = "designation_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    @Column(unique=true)
    String name;

    public Designation() {}

    public Designation(String name) {
        this.name = name;
    }

    public long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Date getDateUpdated() {
        return dateUpdated;
    }

    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }

    // @OneToMany(mappedBy="designation", targetEntity=Participant.class, cascade=CascadeType.ALL)
    // private List<Participant> Participants;
    // public List<Participant> getParticipants() {
    //     return Participants;
    // }

    // public void setParticipants(List<Participant> Participants) {
    //     this.Participants = Participants;
    // }
}
