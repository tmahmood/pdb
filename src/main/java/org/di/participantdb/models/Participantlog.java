package org.di.participantdb.models;

import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.Lob;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.SequenceGenerator;
import javax.persistence.SequenceGenerator;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import org.di.participantdb.enums.Gender;
import org.hibernate.annotations.Type;

import static javax.persistence.GenerationType.AUTO;
import static javax.persistence.GenerationType.SEQUENCE;



@Entity
@Table(name="participantlogs")
public class Participantlog extends AuditModel{

    @Id
    @GeneratedValue(strategy = AUTO, generator = "participantlog_generator")
    @SequenceGenerator(name="participantlog_generator", sequenceName = "participantlog_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    public long getId() {
        return id;
    }

    
    @Lob
    @Column
    @Type(type="org.hibernate.type.MaterializedClobType")
    private String participantData;
    
    public void setParticipantdata(String participantData) {
        this.participantData = participantData;
    }
    
    public String getParticipantdata() {
        return participantData;
    }
    
}
