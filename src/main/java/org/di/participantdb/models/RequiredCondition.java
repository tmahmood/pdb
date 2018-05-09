package org.di.participantdb.models;

import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.SequenceGenerator;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import javax.persistence.UniqueConstraint;
import static javax.persistence.GenerationType.SEQUENCE;



@Entity
@Table(name="required_conditions", uniqueConstraints=@UniqueConstraint(columnNames={"keyword", "condition"}))
public class RequiredCondition {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "required_condition_generator")
    @SequenceGenerator(name="required_condition_generator", sequenceName = "required_condition_seq", allocationSize=1)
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
    
    public Date getDateUpdated() {
        return dateUpdated;
    }
    
    private String keyword;
    
    public void setKeyword(String keyword) {
        this.keyword = keyword;
    }
    
    public String getKeyword() {
        return keyword;
    }
    
    private long condition;
    
    public void setCondition(long condition) {
        this.condition = condition;
    }
    
    public long getCondition() {
        return condition;
    }
}
