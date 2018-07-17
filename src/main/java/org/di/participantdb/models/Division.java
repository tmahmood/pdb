package org.di.participantdb.models;

import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Column;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import java.io.Serializable;
import java.util.Collection;
import java.util.List;
import java.util.ArrayList;
import javax.persistence.OneToMany;
import javax.persistence.CascadeType;
import java.util.Date;
import org.di.participantdb.Location;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;


@Entity
@Table(name="divisions", schema = "location")
public class Division implements LocationInterface, Serializable {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "division_generator")
    @SequenceGenerator(name="division_generator", sequenceName = "division_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private Long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private java.util.Date dateUpdated;
    
    private long geoCode;

    public long getId() {
        return id;
    }
    
    public Long getDivisionId() {
        return id;
    }
    
    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }
    
    @JsonIgnore
    public Date getDateUpdated() {
        return dateUpdated;
    }

    @Column(unique=true)
    private String name;
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getName() {
        return name;
    }

    @OneToMany(mappedBy="division", targetEntity=District.class, cascade=CascadeType.ALL)
    @JsonProperty("districts")
    private List<District> districts;

    public void setDistricts(List<District> districts) {
        this.districts = districts;
    }
    
    public List<District> getDistricts() {
        return districts;
    }

    @OneToMany(mappedBy="division", targetEntity=Citycorporation.class, cascade=CascadeType.ALL)
    @JsonProperty("citycorporations")
    private List<Citycorporation> citycorporations;
    public void setCitycorporations(List<Citycorporation> citycorporations) {
        this.citycorporations = citycorporations;
    }
    
    public List<Citycorporation> getCitycorporations() {
        return citycorporations;
    }

    @Override
    public Location toLocation() {
        return new Location(name, id, this.getChildLocations(), "division");
    }

    @Override
    @JsonIgnore
    public List<Location> getChildLocations() {
        List<Location> locations = new ArrayList<Location>();
        for (District district: districts) {
            locations.add(district.toLocation());
        }
        return locations;
    }

    
    public void setGeocode(long geoCode) {
        this.geoCode = geoCode;
    }
    
    public long getGeocode() {
        return geoCode;
    }
}
