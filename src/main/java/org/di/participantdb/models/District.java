package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.SequenceGenerator;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;

import org.di.participantdb.Location;
import org.di.participantdb.models.LocationInterface;
import static javax.persistence.GenerationType.SEQUENCE;

@Entity
@Table(name="districts", schema = "location")
public class District implements LocationInterface, Serializable {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "district_generator")
    @SequenceGenerator(name="district_generator", sequenceName = "district_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private java.util.Date dateUpdated;

    public long getId() {
        return id;
    }

    public Long getDistrictId() {
        return id;
    }
    
    public void setDateUpdated(java.util.Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }
    
    @JsonIgnore
    public java.util.Date getDateUpdated() {
        return dateUpdated;
    }

    @ManyToOne(optional=false)
    @JoinColumn(name="division_id", referencedColumnName="id")
    private Division division;
    public void setDivision(Division division) {
        this.division = division;
    }
    
    public Division getDivision() {
        return division;
    }

    @JsonProperty("upazilas")
    @OneToMany(mappedBy="district", targetEntity=Upazila.class, cascade=CascadeType.ALL)
    private List<Upazila> upazilas;
    public void setUpazilas(List<Upazila> upazilas) {
        this.upazilas = upazilas;
    }
    
    public List<Upazila> getUpazilas() {
        return upazilas;
    }

    @JsonProperty("municipalities")
    @OneToMany(mappedBy="district", targetEntity=Municipality.class, cascade=CascadeType.ALL)
    private List<Municipality> municipalities;

    // import javax.persistence.OneToMany;
    @JsonProperty("thanas")
    @OneToMany(mappedBy="district", targetEntity=Thana.class, cascade=CascadeType.ALL)
    private List<Thana> thanas;

    
    private String name;
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getName() {
        return name;
    }

    @Override
    public Location toLocation() {
        return new Location(name, id, this.getChildLocations(), "district");
    }

    @Override
    @JsonIgnore
    public List<Location> getChildLocations() {
        List<Location> locations = new ArrayList<Location>();
        for (Upazila upazila: upazilas) {
            locations.add(upazila.toLocation());
        }
        return locations;
    }

    
    private long geoCode;
    
    public void setGeocode(long geoCode) {
        this.geoCode = geoCode;
    }
    
    public long getGeocode() {
        return geoCode;
    }
}
