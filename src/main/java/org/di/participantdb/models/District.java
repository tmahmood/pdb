package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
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

import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.Location;
import org.di.participantdb.models.LocationInterface;

import static javax.persistence.GenerationType.AUTO;
import static javax.persistence.GenerationType.SEQUENCE;

@Accessors(chain = true)
@Data
@Entity
@Table(name="districts", schema = "location")
@JsonIgnoreProperties({"district", "getDistrict", "events"})
public class District implements Serializable {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "district_generator")
    @SequenceGenerator(name="district_generator", sequenceName = "district_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private java.util.Date dateUpdated;

    public Long getDistrictId() {
        return id;
    }

    @ManyToOne(optional=false)
    //@JsonIgnoreProperties({"division", "getDivision", "districts"})
    @JsonBackReference
    @JoinColumn(name="division_id", referencedColumnName="id")
    private Division division;

    @JsonProperty("upazilas")
    @OneToMany(mappedBy="district", targetEntity=Upazila.class, cascade=CascadeType.ALL)
    private List<Upazila> upazilas;

    @JsonProperty("events")
    @JsonBackReference
    @OneToMany(mappedBy = "district", targetEntity = Event.class, cascade = CascadeType.ALL)
    private List<Event> events;

    @JsonProperty("municipalities")
    @OneToMany(mappedBy="district", targetEntity=Municipality.class, cascade=CascadeType.ALL)
    private List<Municipality> municipalities;

    // import javax.persistence.OneToMany;
    @JsonProperty("thanas")
    @OneToMany(mappedBy="district", targetEntity=Thana.class, cascade=CascadeType.ALL)
    private List<Thana> thanas;


    private String name;

    private long geoCode;

    @Override
    public String toString() {
        return name;
    }
}
