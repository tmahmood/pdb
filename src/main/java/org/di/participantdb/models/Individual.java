package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;
import lombok.Data;
import org.di.participantdb.enums.Gender;

import javax.persistence.*;
import java.util.Set;

import static javax.persistence.GenerationType.AUTO;


@EqualsAndHashCode(callSuper = true, exclude = {"events"})
@Accessors(chain = true)
@Data
@Entity
@Table(name = "individuals", uniqueConstraints = {@UniqueConstraint(columnNames = {"name", "phone"})})
public class Individual extends AuditModel {
    String email;

    String phone;

    @Enumerated(EnumType.STRING)
    Gender gender;

    int age;
    @JsonIgnoreProperties({"division", "upazilas", "municipalities", "thanas", "events"})
    @ManyToOne(optional = false)
    @JoinColumn(name = "district_id", referencedColumnName = "id")
    District district;

    @JsonIgnoreProperties({"division", "districts", "upazilas", "municipalities", "thanas"})
    @ManyToOne(optional = false)
    @JoinColumn(name = "division_id", referencedColumnName = "id")
    Division division;

    @ManyToOne
    @JsonIgnoreProperties({"district", "unions"})
    @JoinColumn(name = "upazila_id", referencedColumnName = "id")
    Upazila upazila;

    @ManyToOne
    @JsonIgnoreProperties({"district"})
    @JoinColumn(name = "municipality_id", referencedColumnName = "id")
    Municipality municipality;

    String ward;

    String instituteName;

    @ManyToMany(
            targetEntity = Event.class,
            cascade = CascadeType.ALL,
            mappedBy = "individuals",
            fetch = FetchType.LAZY)
    @JsonIgnoreProperties({"individuals", "participants"})
    Set<Event> events;

    @Id
    @GeneratedValue(strategy = AUTO, generator = "individual_generator")
    @SequenceGenerator(name = "individual_generator", sequenceName = "individual_seq", allocationSize = 1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    private String name;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "designation_id", referencedColumnName = "id")
    private Designation designation;

    @JsonIgnoreProperties("organizations")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "party_id", referencedColumnName = "id")
    private Party party;

    @JsonIgnoreProperties("party")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "organization_id", referencedColumnName = "id")
    private Organization organization;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "committee_id", referencedColumnName = "id")
    private Committee committee;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "thana_id", referencedColumnName = "id")
    private Thana thana;

    @ManyToOne(fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"district"})
    @JoinColumn(name = "citycorporation_id", referencedColumnName = "id")
    private Citycorporation citycorporation;

    @ManyToOne(fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"district"})
    @JoinColumn(name = "union_id", referencedColumnName = "id")
    private Union union;

    @Column(name = "user_name")
    private String userName;

    @Column(name = "role_name")
    private String roleName;

    @Column(name = "region")
    private String region;

    @Column(name = "approval_status")
    private int approvalStatus = 0;

    private boolean deleted = false;

    private String note;

    private int rating;

    private boolean key_leader_contact = false;

    public Individual() {
    }

}
