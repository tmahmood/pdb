package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonIgnore;

import java.io.Serializable;
import java.util.Date;
import java.util.HashMap;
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
import javax.validation.constraints.NotNull;
import org.di.participantdb.Location;
import org.di.participantdb.models.LocationInterface;
import org.hibernate.annotations.GenericGenerator;
import org.hibernate.annotations.Parameter;
import static javax.persistence.GenerationType.IDENTITY;
import static javax.persistence.GenerationType.SEQUENCE;


@Entity
@Table(name="upazilas", schema = "location")
public class Upazila implements LocationInterface, Serializable {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "upazila_generator")
    @SequenceGenerator(name="upazila_generator", sequenceName = "upazila_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    public long getId() {
        return id;
    }
    
    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }
    
    @JsonIgnore
    public Date getDateUpdated() {
        return dateUpdated;
    }

    public Long getUpazilaId() {
        return id;
    }

    @ManyToOne(optional=false)
    @JoinColumn(name="district_id", referencedColumnName="id")
    private District district;
    public void setDistrict(District district) {
        this.district = district;
    }
    
    public District getDistrict() {
        return district;
    }
    
    private String name;
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getName() {
        return name;
    }

    @Override
    public Location toLocation() {
        return new Location(name, id, this.getChildLocations(), "upazila");
    }

    @JsonIgnore
    @Override
    public List<Location> getChildLocations() {
        return null;
    }
    
    private long geoCode;
    
    public void setGeocode(long geoCode) {
        this.geoCode = geoCode;
    }
    
    public long getGeocode() {
        return geoCode;
    }

    // import javax.persistence.OneToMany;
    @OneToMany(mappedBy="upazila", targetEntity=Union.class, cascade=CascadeType.ALL)
    private List<Union> unions;

    public void setUnions(List<Union> unions) {
        this.unions = unions;
    }
    
    public List<Union> getUnions() {
        return unions;
    }
}
