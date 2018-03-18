package org.di.participantdb.models;

import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Column;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import java.util.List;
import java.util.Date;
import javax.persistence.ManyToMany;
import javax.persistence.OneToMany;
import javax.persistence.ManyToOne;
import javax.persistence.CascadeType;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import javax.persistence.ManyToMany;
import javax.persistence.JoinColumn;
import static javax.persistence.GenerationType.SEQUENCE;
import javax.persistence.UniqueConstraint;



@Entity
@Table(name="approvals",
       uniqueConstraints=@UniqueConstraint(columnNames={"participant_id", "field_name", "user_name"})
)
public class Approval {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "approvals_generator")
    @SequenceGenerator(name="approvals_generator", sequenceName = "approvals_seq", allocationSize=50)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;
    /*
     * who approve/rejected it
     */
    @Column(name="user_name")
    private String userName;

    /*
     * Which field
     */
    @Column(name="field_name")
    private String fieldName;
    
    /*
     * Something to explain why it was rejected
     */
    private String note;
    
    /*
     * Pending or rejected
     */
    @Column(name="approval_status")
    private int approvalStatus;


    public long getId() {
        return id;
    }
    
    public void setApprovalStatus(int approvalStatus) {
        this.approvalStatus = approvalStatus;
    }
    
    public int getApprovalStatus() {
        return approvalStatus;
    }
    
    public void setNote(String note) {
        this.note = note;
    }
    
    public String getNote() {
        return note;
    }
    
    public void setUserName(String userName) {
        this.userName = userName;
    }
    
    public String getUserName() {
        return userName;
    }
    
    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }
    
    public Date getDateUpdated() {
        return dateUpdated;
    }

    public long getParticipantId() {
        return participant.getId();
    }

    @ManyToOne(optional=false)
    @JoinColumn(name="participant_id", referencedColumnName="id")
    private Participant participant;
    
    public void setParticipant(Participant participant) {
        this.participant = participant;
    }
    
    public Participant getParticipant() {
        return participant;
    }
    
    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }
    
    public String getFieldName() {
        return fieldName;
    }

    public Approval(String userName, String note, String fieldName, Participant p) {
        this.userName = userName;
        this.note = note;
        this.fieldName = fieldName;
        this.approvalStatus = p.getApprovalStatus() + 1;
        this.participant = p;
    }
    
    public Approval() {
    }
}
