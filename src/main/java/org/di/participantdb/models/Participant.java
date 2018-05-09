package org.di.participantdb.models;

import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import org.di.participantdb.enums.Gender;
import javax.persistence.SequenceGenerator;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;



@Entity
@Table(name="participants")
public class Participant {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "GEN_PARTICIPANT")
    @SequenceGenerator(name = "GEN_PARTICIPANT", sequenceName = "participant_seq")
    @Column(name = "id", insertable=false, updatable = false, columnDefinition="BIGSERIAL")
    private long id;

    @Column(name="date_updated", insertable = false, updatable = true, columnDefinition="TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    @Column(name="date_created", insertable = false, updatable = false, columnDefinition="TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateCreated;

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

    @Column(name="district_id")
    long districtId;

    @Column(name="division_id")
    long divisionId;

    @Column(name="upazila_id")
    long upazilaId;

    @Column(name="thana_id")
    private Long thanaId;

    @Column(name="municipality_id")
    Long municipalityId;

    @Column(name="citycorporation_id")
    private long citycorporationId;

    @Column(name="union_id")
    private Long unionId;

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
    
    public void setApprovalStatus(int approvalStatus) {
        this.approvalStatus = approvalStatus;
    }
    
    public int getApprovalStatus() {
        return approvalStatus;
    }

    public String getEventName(){
        return event.getEventName();
    }

    public Date getEventDate(){
        return event.getEventDate();
    }

    public long getId() {
        return id;
    }

    public long getParticipantId() {
        return id;
    }

    public Date getDateUpdated() {
        return dateUpdated;
    }

    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Designation getDesignation() {
        return designation;
    }

    public String getDesignationName() {
        return designation.getName();
    }

    public void setDesignation(Designation designation) {
        this.designation = designation;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Gender getGender() {
        return gender;
    }

    public void setGender(Gender gender) {
        this.gender = gender;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public Party getParty() {
        return party;
    }

    public void setParty(Party party) {
        this.party = party;
    }

    public String getPartyName() {
        return party.getName();
    }

    public long getPartyId() {
        return party.getId();
    }

    public Organization getOrganization() {
        return organization;
    }

    public void setOrganization(Organization organization) {
        this.organization = organization;
    }

    public String getOrganizationName() {
        return this.organization.getName();
    }

    public Committee getCommittee() {
        return committee;
    }

    public void setCommittee(Committee committee) {
        this.committee = committee;
    }

    public String getCommitteeName() {
        try {
            return committee.getName();
        } catch(NullPointerException e){
            return "";
        }
    }

    public long getDistrictId() {
        return districtId;
    }

    public void setDistrictId(long districtId) {
        this.districtId = districtId;
    }

    public long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(long divisionId) {
        this.divisionId = divisionId;
    }

    public long getUpazilaId() {
        return upazilaId;
    }

    public void setUpazilaId(long upazilaId) {
        this.upazilaId = upazilaId;
    }

    public Long getMunicipalityId() {
        return municipalityId;
    }

    public void setMunicipalityId(long municipalityId) {
        this.municipalityId = municipalityId;
    }

    public long getCitycorporationId() {
        return citycorporationId;
    }

    public void setCitycorporationId(long citycorporationId) {
        this.citycorporationId = citycorporationId;
    }

    public Long getUnionId() {
        return unionId;
    }

    public void setUnionId(long unionId) {
        this.unionId = unionId;
    }

    public Event getEvent() {
        return event;
    }

    public void setEvent(Event event) {
        this.event = event;
    }
    
    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }
    
    public boolean getDeleted() {
        return deleted;
    }
    
    public void setRoleName(String roleName) {
        this.roleName = roleName;
    }
    
    public String getRoleName() {
        return roleName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }
    
    public String getUserName() {
        return userName;
    }
    
    public void setThanaId(Long thanaId) {
        this.thanaId = thanaId;
    }
    
    public Long getThanaId() {
        return thanaId;
    }
    
    private String ward;
    
    public void setWard(String ward) {
        this.ward = ward;
    }
    
    public String getWard() {
        return ward;
    }
}
