package org.di.participantdb.models;

import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import javax.persistence.UniqueConstraint;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;



@Entity
@Table(name="municipalitys", uniqueConstraints={@UniqueConstraint(columnNames = {"name" , "division_id"})})
public class Municipality {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "municipality_generator")
    @SequenceGenerator(name="municipality_generator", sequenceName = "municipality_seq", allocationSize=50)
    @Column(name = "id", updatable = false, nullable = false)
    
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    @Column(unique=true)
    String name;

    @Column(name="division_id")
    private long divisionId;

    @OneToMany(mappedBy="municipality", targetEntity=Participant.class, cascade=CascadeType.ALL)
    private List<Participant> participants;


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

    public long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(long divisionId) {
        this.divisionId = divisionId;
    }

    public List<Participant> getParticipants() {
        return participants;
    }

    public void setParticipants(List<Participant> participants) {
        this.participants = participants;
    }
}
