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

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.Location;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;


@Accessors(chain = true)
@Data
@Entity
@Table(name="divisions", schema = "location")
public class Division implements Serializable {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "division_generator")
    @SequenceGenerator(name="division_generator", sequenceName = "division_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private Long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private java.util.Date dateUpdated;

    private long geoCode;

    public Long getDivisionId() {
        return id;
    }

    @Column(unique=true)
    private String name;

    @OneToMany(mappedBy="division", targetEntity=District.class, cascade=CascadeType.ALL)
    @JsonIgnoreProperties({"division", "getDivision"})
    @JsonProperty("districts")
    private List<District> districts;

    @OneToMany(mappedBy="division", targetEntity=Citycorporation.class, cascade=CascadeType.ALL)
    @JsonProperty("citycorporations")
    @JsonIgnoreProperties({"division"})
    private List<Citycorporation> citycorporations;

    public String toString() {
        return name;
    }
}
