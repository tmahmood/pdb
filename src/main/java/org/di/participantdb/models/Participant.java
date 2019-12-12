package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;
import lombok.experimental.Accessors;
import org.di.participantdb.enums.Gender;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static java.util.stream.Collectors.joining;
import static java.util.stream.Collectors.toCollection;
import static javax.persistence.GenerationType.AUTO;


@EqualsAndHashCode(callSuper = true, exclude = {"event"})
@Data
@Accessors(chain = true)
@Entity
@Table(name="participants")
public class Participant extends AuditModel implements Serializable {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "participant_generator")
    @SequenceGenerator(name="participant_generator", sequenceName = "participant_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    private String name;

    @ManyToOne(optional=false)
    @JoinColumn(name="designation_id", referencedColumnName="id")
    private Designation designation;

    String email;

    String phone;

    @Enumerated(EnumType.STRING)
    Gender gender;

    int age;

    @JsonIgnoreProperties("organizations")
    @ManyToOne(optional=false)
    @JoinColumn(name="party_id", referencedColumnName="id")
    private Party party;

    @JsonIgnoreProperties("party")
    @ManyToOne(optional=false)
    @JoinColumn(name="organization_id", referencedColumnName="id")
    private Organization organization;

    @ManyToOne
    @JoinColumn(name="committee_id", referencedColumnName="id")
    private Committee committee;

    @JsonIgnoreProperties({"division", "upazilas", "municipalities", "thanas", "events"})
    @ManyToOne(optional = false)
    @JoinColumn(name="district_id", referencedColumnName = "id")
    District district;

    @JsonIgnoreProperties({"division", "districts", "upazilas", "municipalities", "thanas"})
    @ManyToOne(optional = false)
    @JoinColumn(name="division_id", referencedColumnName = "id")
    Division division;

    @ManyToOne
    @JsonIgnoreProperties({"district", "unions"})
    @JoinColumn(name="upazila_id", referencedColumnName = "id")
    Upazila upazila;

    @ManyToOne
    @JoinColumn(name="thana_id", referencedColumnName = "id")
    private Thana thana;

    @ManyToOne
    @JsonIgnoreProperties({"district"})
    @JoinColumn(name="municipality_id", referencedColumnName = "id")
    Municipality municipality;

    @ManyToOne
    @JsonIgnoreProperties({"district"})
    @JoinColumn(name="citycorporation_id", referencedColumnName = "id")
    private Citycorporation citycorporation;

    @ManyToOne
    @JsonIgnoreProperties({"district"})
    @JoinColumn(name="union_id", referencedColumnName = "id")
    private Union union;

    String ward;
    String instituteName;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "event_id", referencedColumnName = "id")
    @JsonIgnoreProperties({"participants", "individuals", "event.individuals"})
    private Event event;

    @Column(name="user_name")
    private String userName;

    @Column(name="role_name")
    private String roleName;

    @Column(name="region")
    private String region;


    @Column(name="approval_status")
    private int approvalStatus = 0;

    @OneToMany(mappedBy="participant", targetEntity=Approval.class, cascade=CascadeType.ALL)
    private List<Approval> approval;

    private boolean deleted = false;

    public Participant() {
    }

    // {{{
    public String getEventName(){
        try {
            return event.getEventFullName();
        } catch (NullPointerException ne) {
            return event.getEventName();
        }
    }

    public String getEventDate() {
        return event.getEventDate().toString();
    }

    public String getEventEndDate() {
        try {
            return event.getEventEndDate().toString();
        } catch (NullPointerException ne) {
            return event.getEventDate().toString();
        }
    }

    public Long getParticipantId() {
        return id;
    }

    public String getDesignationName() {
        return designation.getName();
    }

    public String getPartyName() {
        return party.getName();
    }

    public Long getPartyId() {
        return party.getId();
    }

    public String getOrganizationName() {
        return this.organization.getName();
    }

    public String getCommitteeName() {
        try {
            return committee.getName();
        } catch(NullPointerException e){
            return "";
        }
    }

    public Long getDivisionId() {
        return division.getId();
    }

    public Long getDistrictId() {
        return district.getId();
    }

    public Long getUpazilaId() {
        if (upazila != null) {
            return upazila.getId();
        }
        return null;
    }

    public Long getThanaId() {
        if (thana != null) {
            return thana.getId();
        }
        return null;
    }

    public Long getUnionId() {
        if (union != null) {
            return union.getId();
        }
        return null;
    }

    public Long getMunicipalityId() {
        if (municipality != null) {
            return municipality.getId();
        }
        return null;
    }

    public Long getCitycorporationId() {
        if (citycorporation != null) {
            return citycorporation.getId();
        }
        return null;
    }
    // }}}

    @JsonIgnoreProperties({"divisions", "upazilas", "municipalities", "thanas"})
    public String getDivisionName() {
        return division.getName();
    }

    @JsonIgnoreProperties({"upazilas", "municipalities", "thanas"})
    public String getDistrictName() {
        return district.getName();
    }

    public String getUpazilaName() {
        if (upazila != null) return upazila.getName();
        return null;
    }

    public String getUnionName() {
        if (union != null) return union.getName();
        return null;
    }

    public String getMunicipalityName() {
        if (municipality != null) return municipality.getName();
        return null;
    }

    public String getCitycorporationName() {
        if (citycorporation != null) return citycorporation.getName();
        return null;
    }

    public String getThanaName() {
        if (thana != null) return thana.getName();
        return null;
    }


    private String combineNames(String n1, String n2) {
        StringBuilder toReturn = new StringBuilder();
        if (n1 != null && n2 != null) {
            toReturn.append(n1).append("/").append(n2);
        } else if (n1 != null) {
            toReturn.append(n1);
        } else if (n2 != null) {
            toReturn.append(n2);
        }
        return toReturn.toString().equals("") ? null : toReturn.toString();
    }

    public String getCitycorporationSlashMunicipality() {
        return combineNames(
                citycorporation != null ? citycorporation.getName() : null,
                municipality != null ? municipality.getName() : null
        );
    }

    public String getThanaSlashUpazila() {
        return combineNames(
                thana != null ? thana.getName() : null,
                upazila != null ? upazila.getName() : null
        );
    }

    public String getUnionSlashWard() {
        return combineNames(
                ward,
                union != null ? union.getName() : null
        );
    }


    public String getPhoneWithBDCode() {
        List<String> collect = Arrays.asList("=\"",
                Arrays.stream(phone.split(","))
                        .map(s -> "+88" + s)
                        .collect(joining(",")),
                "\"");
        return String.join("", collect);
    }

    public String getCommitteeWithCommitteeIfMissing() {
        if (committee == null) {
            return "";
        }
        if (committee.name.toLowerCase().endsWith("committee")) {
            return committee.name;
        }
        return committee.name + " Committee";
    }

    public Long getEventId() {
        return event.getId();
    }
}
