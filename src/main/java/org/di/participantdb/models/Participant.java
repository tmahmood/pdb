package org.di.participantdb.models;

import java.io.Serializable;
import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.SequenceGenerator;
import javax.persistence.SequenceGenerator;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;

import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.enums.Gender;
import static javax.persistence.GenerationType.AUTO;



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

    @ManyToOne(optional=false)
    @JoinColumn(name="party_id", referencedColumnName="id")
    private Party party;

    @ManyToOne(optional=false)
    @JoinColumn(name="organization_id", referencedColumnName="id")
    private Organization organization;
    
    @ManyToOne(optional=true)
    @JoinColumn(name="committee_id", referencedColumnName="id")
    private Committee committee;

    @ManyToOne(optional = false)
    @JoinColumn(name="district_id", referencedColumnName = "id")
    District district;

    @ManyToOne(optional = false)
    @JoinColumn(name="division_id", referencedColumnName = "id")
    Division division;

    @ManyToOne
    @JoinColumn(name="upazila_id", referencedColumnName = "id")
    Upazila upazila;

    @ManyToOne
    @JoinColumn(name="thana_id", referencedColumnName = "id")
    private Thana thana;

    @ManyToOne
    @JoinColumn(name="municipality_id", referencedColumnName = "id")
    Municipality municipality;

    @ManyToOne
    @JoinColumn(name="citycorporation_id", referencedColumnName = "id")
    private Citycorporation citycorporation;

    @ManyToOne
    @JoinColumn(name="union_id", referencedColumnName = "id")
    private Union union;

    String ward;
    String instituteName;

    @ManyToOne(optional=false)
    @JoinColumn(name="event_id", referencedColumnName="id")
    private Event event;
    
    @Column(name="user_name")
    private String userName;

    @Column(name="role_name")
    private String roleName;
    
    @Column(name="approval_status")
    private int approvalStatus = 0;

    @OneToMany(mappedBy="participant", targetEntity=Approval.class, cascade=CascadeType.ALL)
    private List<Approval> approval;
    
    private boolean deleted = false;

    // {{{
    public String getEventName(){
        return event.getEventName();
    }

    public Date getEventDate(){
        return event.getEventDate();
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

    public String getDivisionName() {
        return division.getName();
    }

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
}
