package org.di.participantdb.models;

import java.io.Serializable;
import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.SequenceGenerator;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import javax.persistence.UniqueConstraint;
import javax.sql.rowset.serial.SerialArray;

import static javax.persistence.GenerationType.AUTO;
import static javax.persistence.GenerationType.SEQUENCE;


@Entity
@Table(name="organizations", uniqueConstraints=@UniqueConstraint(columnNames={"name", "party_id"}))
public class Organization implements Serializable {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "organization_generator")
    @SequenceGenerator(name="organization_generator", sequenceName = "organization_seq", allocationSize=1)
    @Column(name="id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;


    @Column
    String name;

    @ManyToOne(optional=true)
    @JoinColumn(name="party_id", referencedColumnName="id")
    private Party party;

    public long getId() {
        return id;
    }

    public long getOrganizationId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Party getParty() {
        return party;
    }

    public void setParty(Party party) {
        this.party = party;
    }

    // @OneToMany(mappedBy="organization", targetEntity=Participant.class, cascade=CascadeType.ALL)
    // private List<Participant> participants;

    // public List<Participant> getParticipants() {
    //     return participants;
    // }

    // public void setParticipants(List<Participant> participants) {
    //     this.participants = participants;
    // }

    public Date getDateUpdated() {
        return dateUpdated;
    }

    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }
}
