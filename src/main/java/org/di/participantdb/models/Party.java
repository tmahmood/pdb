package org.di.participantdb.models;

import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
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
import static javax.persistence.GenerationType.SEQUENCE;


@Entity
@Table(name="parties")
public class Party {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "party_generator")
    @SequenceGenerator(name="party_generator", sequenceName = "party_seq", allocationSize=50)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;


    @Column(unique=true)
    String name;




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

    // @OneToMany(mappedBy="party", targetEntity=Participant.class, cascade=CascadeType.ALL)
    // private List<Participant> participants;
    // public List<Participant> getParticipants() {
    //     return participants;
    // }

    // public void setParticipants(List<Participant> participants) {
    //     this.participants = participants;
    // }

    // @OneToMany(mappedBy="party", targetEntity=Organization.class, cascade=CascadeType.ALL)
    // private List<Organization> organizations;
    // public List<Organization> getOrganizations() {
    //     return organizations;
    // }

    // public void setOrganizations(List<Organization> organizations) {
    //     this.organizations = organizations;
    // }
}
