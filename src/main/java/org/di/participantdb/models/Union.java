package org.di.participantdb.models;

import java.io.Serializable;
import java.security.SecureRandom;
import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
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
import static javax.persistence.GenerationType.SEQUENCE;



@Entity
@Table(name="unions", schema = "location")
public class Union implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "unions_generator")
    @SequenceGenerator(name="unions_generator", sequenceName = "unions_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;
    
    private String name;
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getName() {
        return name;
    }

    
    private long geoCode;
    
    public void setGeocode(long geoCode) {
        this.geoCode = geoCode;
    }
    
    public long getGeocode() {
        return geoCode;
    }

    @ManyToOne(optional=false)
    @JoinColumn(name="upazila_id", referencedColumnName="id")
    private Upazila upazila;

    public long getId() {
        return id;
    }

    public long getUnionId() {
        return id;
    }
    
    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }
    
    public Date getDateUpdated() {
        return dateUpdated;
    }

    public long getUpazilaId() {
        return upazila.getId();
    }
}
