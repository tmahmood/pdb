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

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.Location;
import org.di.participantdb.models.LocationInterface;
import org.hibernate.annotations.GenericGenerator;
import org.hibernate.annotations.Parameter;
import org.omg.CosNaming.NamingContextExtPackage.StringNameHelper;

import static javax.persistence.GenerationType.AUTO;
import static javax.persistence.GenerationType.IDENTITY;
import static javax.persistence.GenerationType.SEQUENCE;


@Accessors(chain = true)
@Data
@Entity
@Table(name="upazilas", schema = "location")
public class Upazila implements Serializable {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "upazila_generator")
    @SequenceGenerator(name="upazila_generator", sequenceName = "upazila_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    public Long getUpazilaId() {
        return id;
    }

    @ManyToOne(optional=false)
    @JsonIgnoreProperties({"upazilas", "thanas", "unions"})
    @JoinColumn(name="district_id", referencedColumnName="id")
    private District district;

    private String name;

    private long geoCode;

    @JsonIgnoreProperties({"upazila", "getUpazila"})
    @OneToMany(mappedBy="upazila", targetEntity=Union.class, cascade=CascadeType.ALL)
    private List<Union> unions;

    public String toString() {
        return name;
    }
}
