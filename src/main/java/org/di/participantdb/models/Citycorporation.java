package org.di.participantdb.models;

import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Column;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import java.io.Serializable;
import java.util.List;
import javax.persistence.ManyToMany;
import javax.persistence.JoinColumn;
import javax.persistence.OneToMany;
import javax.persistence.ManyToOne;
import javax.persistence.CascadeType;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.*;
import lombok.experimental.Accessors;

import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;


@Accessors(chain = true)
@Data
@Entity
@Table(name="citycorporations", schema = "location")
public class Citycorporation implements Serializable {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "citycorporation_generator")
    @SequenceGenerator(name="citycorporation_generator", sequenceName = "citycorporation_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)

    private long id;

    @JsonIgnore
    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    public long getCityCorporationId() {
        return id;
    }

    @Column(unique=true)
    String name;


    @JsonIgnore
    @ManyToOne(optional=false)
    @JoinColumn(name="division_id", referencedColumnName="id")
    private Division division;

    public Citycorporation() {
    }

    public Citycorporation(String name, Division division) {
        this.name = name;
        this.division = division;
    }

    public String toString() {
        return name;
    }
}
